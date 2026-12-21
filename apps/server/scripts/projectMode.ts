import { mkdir } from "@toonflow/file";
import { adminAccountSchema, assertDatabaseSecret, databaseTarget, passwordSchema, useAccounts } from "@toonflow/multi-tenant-scaffold";
import { prepareDatabase } from "@/utils/database";
import { createAdminPath, readStartupFile, runModeSchema, updateStartupFile } from "@/utils/multiTenant/startup";

// 只返回菜单需要的字段，避免把存储和数据库连接信息输出到终端。
async function manageMode(directory: string, operation: string) {
  const saved = await readStartupFile(directory);
  const state = { mode: saved?.mode ?? "standalone", adminPath: saved?.adminPath };
  if (operation === "inspect") return state;
  if (operation === "prepare") {
    const user = process.env.TOONFLOW_ADMIN_USER;
    const password = process.env.TOONFLOW_ADMIN_PASSWORD;
    delete process.env.TOONFLOW_ADMIN_USER;
    delete process.env.TOONFLOW_ADMIN_PASSWORD;
    await prepareDatabase(directory, saved ?? {});
    const target = databaseTarget(directory);
    if (target.engine === "mysql") assertDatabaseSecret();
    const accounts = useAccounts(directory);
    if (await accounts.isConfigured(target)) return { needsAdmin: false };
    if (!user || !password) return { needsAdmin: true };
    const account = adminAccountSchema.parse(user);
    // setup 仅创建首位管理员，已有管理员时不会走密码重置流程。
    await accounts.setup(account, passwordSchema.parse(password), target);
    return { needsAdmin: false };
  }

  const mode = runModeSchema.parse(operation);
  await mkdir(directory, { recursive: true });
  const updated = await updateStartupFile(directory, current => ({
    ...current,
    mode,
    adminPath: current?.adminPath ?? (mode === "multiTenant" ? createAdminPath() : undefined),
  }));
  return { mode: updated.mode, adminPath: updated.adminPath };
}

const directory = process.env.TOONFLOW_DATA_DIR;
if (!directory) throw new Error("未指定数据目录");
try {
  console.log(JSON.stringify(await manageMode(directory, process.argv[2] ?? "")));
} catch {
  // ORM 异常可能携带查询参数，不能直接打印。
  console.error("无法处理运行模式，请检查 startup.json、数据目录权限、数据库和管理员设置。");
  process.exitCode = 1;
}
