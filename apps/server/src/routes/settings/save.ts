import u from "@/utils";
import { Router } from "express";
import { isAbsolute } from "node:path";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { maxSystemPromptLength } from "@/agent/runtime/prompt";
import { t } from "@/lib/i18n";
import { accountProviderSchema, providerSchema } from "@/utils/ai";
import { nodeToolPermissionsSchema } from "@toonflow/tool-canvas/runtime";

const router = Router();
let saveQueue = Promise.resolve();
const project = z.object({ directory: z.string().min(1).max(4096) });
const projectState = z.object({
  project: project.nullish(), projectList: z.array(project).optional(), sceneList: z.array(project).optional(),
});

export default router.put("/", validateFields({
  expectedLocalAccount: z.object({ id: z.uuid(), admin: z.boolean() }).optional(),
  workspaceOnly: z.boolean().optional(),
  expectedRevision: z.number().int().min(0).max(2147483646).optional(), settings: z.record(z.string(), z.json()).and(z.object({
  agentSystemPrompt: z.string().max(maxSystemPromptLength, { error: () => t`系统提示词不能超过 ${maxSystemPromptLength} 个字符` }).optional(),
  agentNodeTools: nodeToolPermissionsSchema.optional(),
  customProviders: z.array(providerSchema.extend({
    id: z.string().min(1).refine(value => value.toLowerCase() !== "toonflow", "toonflow 为账号供应商保留 ID"), label: z.string(),
  })).optional(),
  toonflowProvider: accountProviderSchema.nullable().optional(),
  multiTenantEnabled: z.boolean().optional(),
  desktopAutoUpdate: z.boolean().optional(),
  desktopUpdateSource: z.enum(["official", "github", "custom"]).optional(),
  desktopUpdateCustomUrl: z.string().max(2048).refine(value => !value || u.desktop.isValidUpdateUrl(value),
    "自定义更新源必须是不含账号、查询参数或锚点的 HTTP(S) 地址").optional(),
  mcp: z.object({ enabled: z.boolean().optional(), token: z.string().optional(), port: z.number().int().min(1).max(65535).optional() }).optional(),
})).refine(value => value.desktopUpdateSource !== "custom" || !!value.desktopUpdateCustomUrl, {
  path: ["desktopUpdateCustomUrl"], message: "选择自定义更新源前，请先填写有效地址",
}) }), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  const { settings } = req.body;
  const user = u.multiTenant.requestIdentity(req);
  const local = u.localAccounts.current();
  if (local && settings.stores?.["toonflow.projectList"] !== undefined) {
    const state = projectState.parse(settings.stores["toonflow.projectList"]);
    const root = await u.workspace.getWorkspaceRoot(req);
    for (const item of [state.project, ...(state.projectList ?? []), ...(state.sceneList ?? [])]) {
      if (item && (!isAbsolute(item.directory) || !u.workspaceFile.isWithin(root, item.directory))) {
        throw Object.assign(new Error("项目目录不属于当前账号"), { status: 403 });
      }
    }
  }
  if (user?.role === "user") {
    const saved = await u.multiTenant.writeUserSettings(user.id, u.multiTenant.userSettings(settings), req.body.expectedRevision);
    res.set("X-元镜视界-Settings-Revision", String(saved.revision));
    return res.json(success({ multiTenantEnabled: true, aiModels: await u.ai.listAiModels() }, "设置已保存"));
  }
  // ACT: 串行保存完整快照，避免较早的请求覆盖较晚的配置。
  const saving = saveQueue.then(async () => {
    const account = local?.admin ? u.localAccounts.admin() : local;
    const expected = req.body.expectedLocalAccount;
    // 普通账号只读到部分设置，提权后旧页面不能把这份快照当作完整配置保存。
    if ((expected || account) && (account?.id !== expected?.id || account?.admin !== expected?.admin)) {
      throw Object.assign(new Error("账号或权限已变更，请刷新页面后再保存"), { status: 409 });
    }
    if (account) {
      if (req.body.expectedRevision === undefined || !settings.stores) {
        throw Object.assign(new Error("请刷新页面后再保存工作区"), { status: 409 });
      }
      const stores = z.record(z.string(), z.json()).parse(settings.stores);
      const db = u.localAccounts.accounts();
      const revision = db.saveWorkspace(account.id, stores, req.body.expectedRevision);
      res.set("X-Toonflow-Settings-Revision", String(revision));
      if (req.body.workspaceOnly) return {};
      // 全局配置保留迁移前的原始快照，不写入任何账号的新项目列表。
      const previous = u.conf.get("settings", {});
      const preserved = account.id === db.legacyOwner() ? ["stores"] : ["stores", "mcp"];
      for (const field of preserved) {
        if (Object.hasOwn(previous, field)) settings[field] = previous[field];
        else delete settings[field];
      }
    }
    if ((account && !account.admin) || (res.locals.multiTenantWeb === true && user?.role === "admin")) {
      const previousSettings = u.conf.get("settings", {});
      const creationSettings = { ...previousSettings };
      for (const field of Object.keys(u.multiTenant.userSettings(previousSettings, !account))) delete creationSettings[field];
      Object.assign(creationSettings, u.multiTenant.userSettings(settings, !account));
      u.cleanNodeMenuSettings(creationSettings);
      u.conf.set("settings", creationSettings);
      return { aiModels: await u.ai.listAiModels(), nodeMenu: u.conf.get("settings.general.nodeMenu") ?? null, multiTenantEnabled: u.multiTenant.isEnabled() };
    }
    u.removeLegacySettings(settings);
    u.cleanNodeMenuSettings(settings);
    const previousSettings = u.conf.get("settings", {});
    const previousAccount = previousSettings.toonflowAccount as { token?: unknown } | null | undefined;
    const nextAccount = settings.toonflowAccount as { token?: unknown } | null | undefined;
    if (account) {
      for (const field of ["toonflowAccount", "toonflowProvider"]) {
        if (Object.hasOwn(previousSettings, field)) settings[field] = previousSettings[field];
        else delete settings[field];
      }
    } else if (!nextAccount?.token || nextAccount.token !== previousAccount?.token) settings.toonflowProvider = null;
    // 开关只由超管接口修改；保存时读取最新值，避免其他页面的旧快照覆盖。
    settings.multiTenantEnabled = u.multiTenant.isEnabled();
    u.conf.set("settings", settings);
    await u.mcpRuntime.reloadMcpRuntime();
    return { customProviders: settings.customProviders ?? [], mediaProviderConfigs: settings.mediaProviderConfigs ?? {}, toonflowProvider: account ? undefined : settings.toonflowProvider ?? null,
      aiModels: await u.ai.listAiModels(), nodeMenu: u.conf.get("settings.general.nodeMenu") ?? null, multiTenantEnabled: u.multiTenant.isEnabled() };
  });
  saveQueue = saving.then(() => {}, () => {});
  res.json(success(await saving, "设置已保存"));
});
