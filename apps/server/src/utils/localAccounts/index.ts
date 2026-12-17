import { AsyncLocalStorage } from "node:async_hooks";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { basename, dirname, isAbsolute, relative, resolve } from "node:path";
import { lstat, readdir, realpath } from "@toonflow/file";
import type { Request, Response, NextFunction } from "express";
import { adminAccountSchema, openLocalAccounts, passwordSchema } from "@toonflow/multi-tenant-auth";
import { isLocalClient, trustedProxyOrigin } from "@/lib/localDeployment";
import conf from "@/utils/conf";
import { isLocalDeployment } from "@/utils/multiTenant/mode";
import { assertAppRequest, getAppOrigin } from "@/utils/mcp/control";
import { accessPath } from "@/lib/middleware";
import { z } from "zod";

type Accounts = ReturnType<typeof openLocalAccounts>;
type Account = ReturnType<Accounts["get"]>;
const identity = new AsyncLocalStorage<Account>();
const challenges = new Map<string, { answer: string; expires: number }>();
const registrationListeners = new Set<(enabled: boolean) => void>();
const sessionAge = 7 * 24 * 60 * 60 * 1000;
const captchaAge = 120000;
let database: Accounts | undefined;
let checking = 0;
const publicPaths = new Set(["/api/multitenant/user/session", "/api/localaccounts/captcha", "/api/localaccounts/register", "/api/localaccounts/login"]);

export const credentials = {
  userName: adminAccountSchema,
  password: passwordSchema,
  captchaId: z.string().regex(/^[a-f0-9]{32}$/),
  captcha: z.string().regex(/^\d{5}$/),
};
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const enabled = isLocalDeployment;
export const current = () => identity.getStore();

export function runScheduled<T>(id: string | undefined, action: () => T) {
  // 定时器会继承设置它的请求上下文，旧任务不能因此记到其他用户账上。
  return id && enabled() ? identity.run(accounts().get(id), action) : identity.exit(action);
}

function fail(message: string, status: number): never {
  throw Object.assign(new Error(message), { status });
}

export function accounts() {
  if (!enabled()) fail("本机账号未启用", 404);
  if (!database) {
    const settings = conf.get("settings", {});
    const stores = z.record(z.string(), z.unknown()).parse(settings.stores ?? {});
    const shortcuts = (settings.general as { canvasShortcuts?: unknown } | undefined)?.canvasShortcuts;
    if (shortcuts) stores["toonflow.canvasShortcuts"] = shortcuts;
    database = openLocalAccounts(process.env.TOONFLOW_DATA_DIR!, stores);
  }
  return database;
}

export async function initialize() {
  if (!enabled()) return;
  const db = accounts();
  const owner = db.legacyOwner();
  if (!owner) return;
  const { stores, revision } = db.workspace(owner);
  const state = stores["toonflow.projectList"] as { projectList?: unknown[] } | undefined;
  if (revision || state?.projectList?.length) return;

  // 部分旧版本清空了最近列表但保留了文档布局。仅恢复曾打开且仍有画布的项目，不扫描未知目录。
  const { isWithin, hasCanvasFile } = await import("@/utils/workspace/files");
  const root = resolve(dirname(conf.path), "workspaces");
  const prefix = "toonflow:documentLayout:";
  const projects: { directory: string; name: string; lastOpenedAt: number }[] = [];
  for (const key of Object.keys(stores)) {
    if (!key.startsWith(prefix)) continue;
    const path = key.slice(prefix.length);
    if (!isAbsolute(path) || !isWithin(root, path)) continue;
    const directory = await realpath(path).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT" || error.code === "ENOTDIR") return;
      throw error;
    });
    if (!directory || relative(path, directory) || projects.some(item => !relative(item.directory, directory))) continue;
    if (!(await lstat(directory)).isDirectory()) continue;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (!entry.isFile() || !/\.json$/i.test(entry.name) || !await hasCanvasFile(resolve(directory, entry.name))) continue;
      projects.push({ directory, name: basename(directory), lastOpenedAt: 0 });
      break;
    }
  }
  if (projects.length) db.saveWorkspace(owner, { ...stores, "toonflow.projectList": { ...state, projectList: projects } }, revision);
}

export function registrationEnabled(req: Request) {
  return accounts().registration(isLocalClient(req)).enabled;
}

export function onRegistrationChange(listener: (enabled: boolean) => void) {
  registrationListeners.add(listener);
  return () => registrationListeners.delete(listener);
}

function notifyRegistration(enabled: boolean) {
  for (const listener of registrationListeners) listener(enabled);
}

export function setRegistrationEnabled(enabled: boolean) {
  admin();
  accounts().setRegistrationEnabled(enabled);
  notifyRegistration(enabled);
}

export function captcha() {
  for (const [key, value] of challenges) if (value.expires <= Date.now()) challenges.delete(key);
  if (challenges.size >= 256) fail("验证码请求过多，请稍后再试", 429);
  const captchaId = randomBytes(16).toString("hex");
  const answer = randomInt(100000).toString().padStart(5, "0");
  challenges.set(captchaId, { answer, expires: Date.now() + captchaAge });
  const digits = ["M0 0H12V20H0Z", "M1 5L6 0V20M1 20H11", "M0 0H12V9L0 19V20H12", "M0 0H12V20H0M3 10H12",
    "M10 20V0L0 14H13", "M12 0H0V10H12V20H0", "M12 0H0V20H12V10H0", "M0 0H12L3 20", "M0 0H12V20H0ZM0 10H12", "M0 20H12V0H0V10H12"];
  const paths = [...answer].map((digit, i) => `<path transform="translate(${10 + 24 * i} ${randomInt(6, 13)}) rotate(${randomInt(-13, 14)} 6 10)" d="${digits[Number(digit)]}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="40" fill="none"><rect width="128" height="40" rx="6" fill="#edf3ff"/><path d="M0 ${randomInt(8, 34)} Q50 6 128 ${randomInt(5, 34)}" stroke="#8da7d5"/><g stroke="#273d74" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">${paths}</g></svg>`;
  return { captchaId, validForMs: captchaAge, image: "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64") };
}

function cookieName(req: Request) { return "localSession" + req.socket.localPort; }
function sessionKey(req: Request) {
  const name = cookieName(req) + "=";
  const value = req.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(name))?.slice(name.length);
  return value && /^[a-f0-9]{64}$/.test(value) ? digest(value) : "";
}
function digest(token: string) { return createHash("sha256").update(token).digest("hex"); }

async function passwordWork<T>(work: () => Promise<T>) {
  if (checking >= 4) fail("登录请求过多，请稍后重试", 429);
  checking++;
  try { return await work(); }
  finally { checking--; }
}

export function authenticate(req: Request, res: Response, register: boolean) {
  const { userName, password, captchaId, captcha } = z.object(credentials).parse(req.body);
  const challenge = challenges.get(captchaId);
  challenges.delete(captchaId);
  if (!challenge || challenge.expires <= Date.now() || captcha !== challenge.answer) fail("验证码错误或已过期，请重试", 400);
  return passwordWork(async () => {
    const db = accounts();
    let account: Account;
    if (register) {
      const email = emailSchema.parse(req.body.email);
      const hash = await Bun.password.hash(password, { algorithm: "argon2id" });
      account = db.register(userName, email, hash, isLocalClient(req));
      if (account.admin) notifyRegistration(db.registration(false).enabled);
    } else {
      const row = db.find(userName.toLowerCase());
      if (!row || !await Bun.password.verify(password, row.passwordHash)) fail("用户名或密码错误", 401);
      if (db.find(userName.toLowerCase())?.passwordHash !== row.passwordHash) fail("密码已变更，请重新登录", 401);
      account = db.get(row.id);
      if (account.disabled) fail("账号已停用，请联系超级管理员", 403);
    }
    const token = randomBytes(32).toString("hex");
    db.startSession(account.id, digest(token), Date.now() + sessionAge, sessionKey(req));
    res.cookie(cookieName(req), token, { httpOnly: true, sameSite: "strict", secure: req.secure || !!res.locals.localProxyOrigin, path: "/api", maxAge: sessionAge });
    return account;
  });
}

export function changePassword(req: Request, newPassword: string, targetId?: string) {
  const actor = current();
  if (!actor) fail("请先登录本机账号", 401);
  if (targetId) {
    admin();
    if (targetId === actor.id) fail("修改自己的密码需要验证当前密码", 400);
  }
  const db = accounts();
  const target = targetId ? db.get(targetId) : actor;
  const row = db.find(target.userName.toLowerCase());
  if (!row) fail("账号不存在", 404);
  return passwordWork(async () => {
    if (!targetId && !await Bun.password.verify(req.body.currentPassword, row.passwordHash)) fail("当前密码错误", 400);
    if (targetId ? await Bun.password.verify(newPassword, row.passwordHash) : req.body.currentPassword === newPassword) {
      fail("新密码不能与当前密码相同", 400);
    }
    const hash = await Bun.password.hash(newPassword, { algorithm: "argon2id" });
    const session = db.session(sessionKey(req));
    if (session?.id !== actor.id) fail("登录已失效，请重新登录", 401);
    if (targetId && !session.admin) fail("仅超级管理员可以重置其他用户的密码", 403);
    db.setPassword(target.id, hash, row.passwordHash);
  });
}

export function logout(req: Request, res: Response) {
  accounts().expire(sessionKey(req));
  clearSessionCookie(req, res);
}

export function clearSessionCookie(req: Request, res: Response) {
  res.clearCookie(cookieName(req), { path: "/api", secure: req.secure || !!res.locals.localProxyOrigin });
}

export function admin() {
  // 请求体读取期间权限可能变化，执行管理操作前再核实一次。
  const actor = current();
  const account = actor?.admin ? accounts().get(actor.id) : undefined;
  if (!account?.admin || account.disabled) fail("仅超级管理员可以执行此操作", 403);
  return account;
}

export function access(req: Request, res: Response, next: NextFunction) {
  const path = accessPath(req);
  const localHost = isLocalClient(req);
  if (localHost && !path) return next();
  const accountsEnabled = enabled();
  if (accountsEnabled && !localHost) {
    // 代理保留原始 Host。域名只开放创作 Web，不赋予本机设备权限，也不信任转发头提供的身份。
    const origin = trustedProxyOrigin(req);
    if (!origin) fail("该域名不在可信访问名单中", 403);
    if (path && !path.startsWith("/api/")) fail("该服务仅限本机访问", 403);
    res.locals.localProxyOrigin = origin;
  }
  if (!path?.startsWith("/api/")) return next();
  if (path.startsWith("/api/localaccounts/") && !accountsEnabled) fail("本机账号未启用", 404);
  if (!accountsEnabled) return next();
  if (/^\/api\/(channel|providers\/(account|builtin)|multitenant\/(providers\/builtin|models\/cloud))(\/|$)/.test(path)) {
    fail("本机部署已关闭云端服务", 410);
  }
  // 原生 EventSource 不能附带自定义请求头。仅此公开的布尔状态流使用同源校验。
  if (path === "/api/localaccounts/registrationevents" && req.method === "GET") {
    getAppOrigin(req);
    return next();
  }
  if (path.startsWith("/api/localaccounts/")) {
    assertAppRequest(req);
    res.set("Cache-Control", "no-store");
    if (path === "/api/localaccounts/register" && !registrationEnabled(req)) fail("当前未开放注册", 403);
  } else if (!["GET", "HEAD"].includes(req.method)) getAppOrigin(req);
  const key = sessionKey(req);
  const account = key ? accounts().session(key) : undefined;
  if (!account) {
    if (publicPaths.has(path)) return next();
    fail("请先登录本机账号", 401);
  }
  const expected = req.get("x-toonflow-local-account");
  if (expected !== undefined && expected !== account.id) fail("账号已切换，请刷新页面", 409);
  if (path.startsWith("/api/assets/") && !["GET", "HEAD"].includes(req.method) && !expected) {
    fail("请刷新页面后再管理素材", 409);
  }
  // 外部控制连接沿用原主机凭据，不能给其他账号开放旧项目。
  if (/^\/api\/(mcp\/control|agents\/a2a)(\/|$)/.test(path) && (!account.admin || account.id !== accounts().legacyOwner())) {
    fail("当前账号不能操作原主机的工作区连接", 403);
  }
  if (path.startsWith("/api/multitenant/") && !publicPaths.has(path)) fail("本机模式不开放多租户管理", 403);
  if (!account.admin && (/^\/api\/(providers|plugins|localmodels|mcp\/servers|mobilelink|connection|teams|desktop)(\/|$)/.test(path)
    || /^\/api\/(nodes|tools|ext|skills|agents)\/(install|uninstall|save|setenabled|connect)/.test(path))) {
    fail("仅超级管理员可以管理本机配置", 403);
  }
  res.locals.localAccount = account;
  return identity.run(account, next);
}
