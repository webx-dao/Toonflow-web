import { copyFile, cp, lstat, mkdir, readFile, readdir, rename, unlink, writeAtomic, writeFile } from "@toonflow/file";
import { resolve } from "node:path";

export default async function initializePlugins(
  targetDirectory: string,
  sourceDirectory: string,
  fileFilter?: RegExp | readonly string[],
  revision?: string,
  mode: "once" | "repair" | "refresh" = "once",
) {
  const marker = resolve(targetDirectory, "initialized");
  const initialized = await readFile(marker, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const current = initialized !== null && (revision === undefined || initialized === revision);
  if (current && mode === "once") return;

  const entries = await readdir(sourceDirectory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const files = entries.filter(file => fileFilter
    ? file.isFile() && (fileFilter instanceof RegExp ? fileFilter.test(file.name) : fileFilter.includes(file.name))
    : file.isDirectory());
  if (Array.isArray(fileFilter) && files.length !== fileFilter.length) throw new Error(`内置插件不完整：${sourceDirectory}`);
  if (!files.length) return;
  await mkdir(targetDirectory, { recursive: true });
  if (mode !== "once" && !(await lstat(targetDirectory)).isDirectory()) throw new Error(`内置插件需要普通目录：${targetDirectory}`);
  for (const file of files) {
    const source = resolve(sourceDirectory, file.name);
    const target = resolve(targetDirectory, file.name);
    if (mode !== "once") {
      const installed = await lstat(target).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error;
      });
      if (installed && !installed.isFile()) throw new Error(`插件目标不是普通文件：${target}`);
      // 同版本日常启动只补缺失或空文件，保留从市场安装的版本及本地修改。
      if (mode === "repair" && (current || revision === undefined) && installed?.size) continue;
      const sourceBytes = await readFile(source);
      if (!sourceBytes.length) throw new Error(`内置插件为空：${source}`);
      if (installed?.size === sourceBytes.length && (await readFile(target)).equals(sourceBytes)) continue;
      await writeAtomic(target, sourceBytes, { exclusive: !installed, mode: 0o666 });
      continue;
    }
    if (revision === undefined) {
      await cp(source, target, { recursive: true, force: false });
      continue;
    }
    // ACT: 版本同步仅覆盖匹配的内置单文件；同目录 rename 保留失败时的旧文件。
    const temporary = resolve(targetDirectory, `.pluginSync${crypto.randomUUID()}`);
    try {
      await copyFile(source, temporary);
      await rename(temporary, target);
    } catch (error) {
      await unlink(temporary).catch((cleanupError: NodeJS.ErrnoException) => {
        if (cleanupError.code !== "ENOENT") console.warn(`插件同步临时文件清理失败：${temporary}`, cleanupError);
      });
      throw error;
    }
  }
  if (current) return;
  await (revision === undefined ? writeFile(marker, "", { flag: "wx" }) : writeAtomic(marker, revision, { mode: 0o666 })).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "EEXIST") throw error;
  });
}
