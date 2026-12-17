import { $ } from "bun";
import { readdir, rm } from "@toonflow/file";
import { resolve } from "node:path";

const projectDir = resolve(import.meta.dirname, "../../..");

// ACT: Bun 1.3.14 在 Linux 的 --filter 会误读小驼峰目录；修复后可复用根目录的批量构建命令。
for (const group of ["nodes", "tools", "ext"]) {
  const groupDirectory = resolve(projectDir, "packages", group);
  await rm(resolve(projectDir, "build", group), { recursive: true, force: true });
  for (const entry of await readdir(groupDirectory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    // Vite 及其配置统一用 Bun，避免本机 Node 接管后无法加载工作区的 JSON 模块。
    await $`${process.execPath} --bun run build`
      .cwd(resolve(groupDirectory, entry.name))
      .env({ ...process.env, NODE_ENV: "production" });
  }
}

await $`${process.execPath} --bun run build`.cwd(resolve(projectDir, "apps/web"));
await $`${process.execPath} run build`.cwd(resolve(projectDir, "apps/server"));
