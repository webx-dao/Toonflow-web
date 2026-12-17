import { $ } from "bun";
import { lstat, readFile, readdir, rm } from "@toonflow/file";
import { resolve } from "node:path";
import { appVersion } from "../../../appVersion";
import initializePlugins from "../src/utils/plugins/initialize";

const projectDir = resolve(import.meta.dirname, "../../..");
const nodesRoot = resolve(projectDir, "build/nodes");
const ensureNodes = process.argv.includes("--ensureNodes");
const syncNodes = process.argv.includes("--syncNodes");

// ACT: Bun 1.3.14 在 Linux 的 --filter 会误读小驼峰目录；修复后可复用根目录的批量构建命令。
async function buildGroup(group: string, directories: string[]) {
  await rm(resolve(projectDir, "build", group), { recursive: true, force: true });
  for (const directory of directories) {
    // Vite 及其配置统一用 Bun，避免本机 Node 接管后无法加载工作区的 JSON 模块。
    await $`${process.execPath} --bun run build`
      .cwd(resolve(projectDir, "packages", group, directory))
      .env({ ...process.env, NODE_ENV: "production" });
  }
}

async function packageDirectories(group: string) {
  const entries = await readdir(resolve(projectDir, "packages", group), { withFileTypes: true });
  return entries.filter(entry => entry.isDirectory()).map(entry => entry.name);
}

async function invalidNode(files: string[]) {
  for (const file of files) {
    const path = resolve(nodesRoot, file);
    const info = await lstat(path).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
    if (!info?.isFile() || !info.size || info.size > 20 * 1024 * 1024) return file;
    const source = await readFile(path, "utf8");
    if (!/^\/\*! toonflowNode:\{[^\r\n]*\} \*\/\r?\n\S/.test(source)) return file;
  }
}

const nodes = await packageDirectories("nodes");
if (!nodes.length) throw new Error("packages/nodes 中没有内置节点，已中止部署。");
const files = nodes.map(name => `${name}.umd.js`);
const missing = ensureNodes && await invalidNode(files);
if (missing) console.log(`内置节点产物缺失或无效：${missing}`);
if (!ensureNodes || missing) {
  console.log(`正在构建 ${nodes.length} 个内置节点…`);
  await buildGroup("nodes", nodes);
  const invalid = await invalidNode(files);
  if (invalid) throw new Error(`节点构建产物缺失或无效：${invalid}，未同步到数据目录。`);
}

if (!ensureNodes) {
  for (const group of ["tools", "ext"]) await buildGroup(group, await packageDirectories(group));
  await $`${process.execPath} --bun run build`.cwd(resolve(projectDir, "apps/web"));
  await $`${process.execPath} run build`.cwd(resolve(projectDir, "apps/server"));
}

// 仅本机部署显式同步。普通构建和镜像打包不写入运行中的数据目录。
if (syncNodes || ensureNodes) {
  const target = resolve(process.env.TOONFLOW_DATA_DIR ?? resolve(projectDir, "data"), "nodes");
  await initializePlugins(target, nodesRoot, files, appVersion, syncNodes ? "refresh" : "repair");
  console.log(`已准备 ${files.length} 个内置节点：${target}`);
}
