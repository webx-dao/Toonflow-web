import { fileURLToPath } from "node:url";
import { basename } from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { readFile } from "@toonflow/file";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";
import { appVersion } from "../../appVersion.ts";
import postcssConfig from "../../postcss.config.ts";
import { i18nPlugin } from "@toonflow/i18n/vite";
import { isLocalClient, trustedProxyHosts, trustedProxyOrigin } from "@toonflow/server/localDeployment";

const serverOrigin = `http://127.0.0.1:${process.env.TOONFLOW_SERVER_PORT || 3000}`;

// 本地静态服务不一定启用 HTTP 压缩。只压缩纯数据，仍由原模块按需加载、解析。
function compressedText(text: string) {
  const data = gzipSync(text, { level: 9 }).toString("base64");
  return `strFromU8(gunzipSync(strToU8(atob("${data}"), true)))`;
}

export default defineConfig(({ command }) => ({
  css: { postcss: postcssConfig },
  define: {
    "import.meta.env.appVersion": JSON.stringify(appVersion),
  },
  server: {
    allowedHosts: ["localhost", "127.0.0.1", ...trustedProxyHosts],
    // 限制开发服务器的文件范围，仓库根目录下的 data 和 work 不作为静态文件提供。
    fs: { allow: ["../../apps", "../../packages", "../../node_modules"] },
    proxy: {
      "/mcp": { target: serverOrigin, changeOrigin: false },
      "/a2a": { target: serverOrigin, changeOrigin: false },
      "/api": {
        target: serverOrigin,
        changeOrigin: false,
        configure(proxy) {
          proxy.on("proxyReq", (request, incoming) => {
            request.setHeader("x-toonflow-local-client", ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(incoming.socket.remoteAddress ?? "") ? "1" : "0");
          });
        },
      },
    },
  },
  resolve: {
    dedupe: ["element-plus", "fflate"],
    alias: [
      { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
      { find: /^shiki$/, replacement: fileURLToPath(new URL("./src/lib/shiki.ts", import.meta.url)) },
      { find: /^shiki\/wasm$/, replacement: "shiki/onig.wasm?init" },
    ],
  },
  build: {
    outDir: "../../build/web",
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "threeCore", test: /\/three\/build\/three\.core\.js$/ },
            { name: "proseMirror", test: /\/prosemirror-[a-z-]+\// },
            { name: "chartRenderer", test: /\/zrender\// },
          ],
        },
      },
    },
  },
  plugins: [
    {
      name: "trustedHost",
      apply: "serve",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (isLocalClient(req) || trustedProxyOrigin(req)) return next();
          res.statusCode = 403;
          res.end("Forbidden");
        });
      },
    },
    {
      name: "compressDiagramModules",
      apply: "build",
      enforce: "pre",
      transform(code, id) {
        // 这两个依赖已由上游打成独立文件，分包器无法再按模块拆开。只处理不依赖其他文件的版本。
        const elk = id.endsWith("/elkjs/lib/elk.bundled.js");
        const parser = id.includes("/@mermaid-js/parser/dist/chunks/mermaid-parser.core/") && id.endsWith(".mjs");
        if ((!elk && !parser) || code.length < 500_000) return;
        let bindings = "default: elk";
        if (elk) {
          code = `const module = { exports: {} }, exports = module.exports;\n${code}\nexport default module.exports;`;
        } else {
          const { body } = this.parse(code);
          if (body.some(item => item.type === "ImportDeclaration" || item.type === "ExportAllDeclaration")) return;
          const names: string[] = [];
          for (const item of body) {
            if (item.type !== "ExportNamedDeclaration") continue;
            if (item.source || item.declaration) return;
            for (const { exported } of item.specifiers) {
              if (exported.type !== "Identifier") return;
              names.push(exported.name);
            }
          }
          if (!names.length) return;
          bindings = names.join(", ");
        }
        const source = gzipSync(code, { level: 9 });
        const integrity = "sha384-" + createHash("sha384").update(source).digest("base64");
        const file = this.emitFile({ type: "asset", name: elk ? "graphLayout.gz" : "diagramParser.gz", source });
        return `import { loadDiagramModule } from "@/lib/loadDiagramModule";
          ${elk ? "" : "export "}const { ${bindings} } = await loadDiagramModule(import.meta.ROLLUP_FILE_URL_${file}, "${integrity}");
          ${elk ? "export default elk;" : ""}`;
      },
    },
    {
      name: "compressTextData",
      apply: "build",
      async transform(code, id) {
        const imports = 'import { gunzipSync, strFromU8, strToU8 } from "fflate";';
        if (/\/packages\/i18n\/src\/locales\/\w+\.json$/.test(id)) {
          const text = await readFile(id, "utf8");
          return `${imports}export default JSON.parse(${compressedText(text)});`;
        }
        if (/\/@shikijs\/langs\/dist\/cpp(?:-macro)?\.mjs$/.test(id)) {
          const compressed = code.replace(/JSON\.parse\(("(?:[^"\\]|\\.)*")\)/g, (_, value) =>
            `JSON.parse(${compressedText(JSON.parse(value))})`);
          if (compressed !== code) return imports + compressed;
        }
      },
    },
    {
      name: "externalDependencySourcemaps",
      apply: "serve",
      enforce: "post",
      transform(code, id) {
        if (this.environment.mode !== "dev" || this.environment.config.consumer !== "client"
          || !this.environment.depsOptimizer?.isOptimizedDepFile(id)) return;
        // ACT: Vite 8 的大型内联映射会卡死 Edge DevTools；复用现有 .map 路由，上游修复后移除。
        return { code: `${code}\n//# sourceMappingURL=${basename(id.split("?")[0])}.map`, map: { mappings: "" } };
      },
    },
    i18nPlugin(),
    vue(),
    components({
      globsExclude: ["src/components/settings/panels/**/*Dialog.vue"],
      // ACT: 声明由开发服务生成，避免 dev 与 build 并行抢写同一源码文件。
      dts: command === "serve" ? "src/types/components.d.ts" : false,
      resolvers: [
        ElementPlusResolver(),
        (name) => {
          if (name.startsWith("Icon")) return { name, from: "@tabler/icons-vue" };
        },
      ],
    }),
  ],
}));
