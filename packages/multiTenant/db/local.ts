import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { and, eq, getTableColumns, gt, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";

const accounts = sqliteTable("localAccounts", {
  id: text().primaryKey(),
  userName: text().notNull(),
  userNameKey: text().notNull().unique(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  admin: integer({ mode: "boolean" }).notNull(),
  disabled: integer({ mode: "boolean" }).notNull().default(false),
  textLimit: integer().notNull().default(0),
  videoLimit: integer().notNull().default(0),
  textUsed: integer().notNull().default(0),
  videoUsed: integer().notNull().default(0),
  textUnknown: integer().notNull().default(0),
  videoUnknown: integer().notNull().default(0),
});
const sessions = sqliteTable("localSessions", {
  tokenHash: text().primaryKey(),
  account: text().notNull(),
  expires: integer().notNull(),
});
const workspaces = sqliteTable("localWorkspaces", {
  account: text().primaryKey(),
  legacy: integer({ mode: "boolean" }).notNull(),
  stores: text({ mode: "json" }).$type<Record<string, unknown>>().notNull(),
  revision: integer().notNull().default(0),
});
// 媒体共用原视频计量表和 video* 字段，保留旧额度、用量、未计量次数和任务结算记录。
const mediaTasks = sqliteTable("localVideoUsage", {
  task: text().primaryKey(),
  account: text().notNull(),
  tokens: integer(),
  settled: integer({ mode: "boolean" }).notNull().default(false),
});
const { passwordHash, userNameKey, ...profile } = getTableColumns(accounts);

function fail(message: string, status: number): never {
  throw Object.assign(new Error(message), { status });
}

export function openLocalAccounts(directory: string, legacyStores: Record<string, unknown> = {}) {
  const db = drizzle(new Database(resolve(directory, "localAccounts.sqlite"), { create: true, strict: true }));
  db.run(sql`CREATE TABLE IF NOT EXISTS localAccounts (
    id TEXT PRIMARY KEY, userName TEXT NOT NULL, userNameKey TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE, passwordHash TEXT NOT NULL, admin INTEGER NOT NULL, disabled INTEGER NOT NULL DEFAULT 0,
    textLimit INTEGER NOT NULL DEFAULT 0, videoLimit INTEGER NOT NULL DEFAULT 0,
    textUsed INTEGER NOT NULL DEFAULT 0, videoUsed INTEGER NOT NULL DEFAULT 0,
    textUnknown INTEGER NOT NULL DEFAULT 0, videoUnknown INTEGER NOT NULL DEFAULT 0
  )`);
  if (!db.all<{ name: string }>(sql`PRAGMA table_info(localAccounts)`).some(column => column.name === "disabled")) {
    db.run(sql`ALTER TABLE localAccounts ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0`);
  }
  db.run(sql`CREATE TABLE IF NOT EXISTS localSessions (
    tokenHash TEXT PRIMARY KEY, account TEXT NOT NULL, expires INTEGER NOT NULL
  )`);
  db.run(sql`CREATE INDEX IF NOT EXISTS localSessionsAccount ON localSessions (account, expires)`);
  db.run(sql`CREATE TABLE IF NOT EXISTS localVideoUsage (
    task TEXT PRIMARY KEY, account TEXT NOT NULL, tokens INTEGER, settled INTEGER NOT NULL DEFAULT 0
  )`);

  // 旧账号没有注册时间，且从未删除或替换账号。只在首次升级时按插入顺序确定旧工作区归属。
  db.transaction(tx => {
    tx.run(sql`CREATE TABLE IF NOT EXISTS localWorkspaces (
      account TEXT PRIMARY KEY REFERENCES localAccounts(id), legacy INTEGER NOT NULL,
      stores TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0
    )`);
    tx.run(sql`CREATE UNIQUE INDEX IF NOT EXISTS localLegacyOwner ON localWorkspaces(legacy) WHERE legacy = 1`);
    const owner = tx.select().from(workspaces).where(eq(workspaces.legacy, true)).get();
    const missing = tx.select({ id: accounts.id }).from(accounts).leftJoin(workspaces, eq(accounts.id, workspaces.account))
      .where(sql`${workspaces.account} IS NULL`).orderBy(sql`localAccounts.rowid`).all();
    for (const [index, { id }] of missing.entries()) {
      const legacy = !owner && index === 0;
      tx.insert(workspaces).values({ account: id, legacy, stores: legacy ? legacyStores : {} }).run();
    }
  }, { behavior: "immediate" });

  function get(id: string) {
    return db.select(profile).from(accounts).where(eq(accounts.id, id)).get() ?? fail("账号不存在", 404);
  }
  function expire(tokenHash: string) {
    if (tokenHash) db.update(sessions).set({ expires: 0 }).where(eq(sessions.tokenHash, tokenHash)).run();
  }
  function expireAll(id: string) {
    db.update(sessions).set({ expires: 0 }).where(and(eq(sessions.account, id), gt(sessions.expires, Date.now()))).run();
  }
  function record(id: string, kind: "text" | "media", tokens?: number) {
    const field = tokens === undefined ? (kind === "text" ? "textUnknown" : "videoUnknown") : (kind === "text" ? "textUsed" : "videoUsed");
    db.update(accounts).set({ [field]: sql`${accounts[field]} + ${tokens ?? 1}` }).where(eq(accounts.id, id)).run();
  }
  function mediaUsage(task: string) {
    return db.select().from(mediaTasks).where(eq(mediaTasks.task, task)).get();
  }
  return {
    get,
    expire,
    legacyOwner() {
      return db.select({ id: workspaces.account }).from(workspaces).where(eq(workspaces.legacy, true)).get()?.id;
    },
    workspace(account: string) {
      return db.select({ stores: workspaces.stores, revision: workspaces.revision }).from(workspaces)
        .where(eq(workspaces.account, account)).get() ?? fail("账号工作区不存在", 403);
    },
    saveWorkspace(account: string, stores: Record<string, unknown>, revision: number) {
      const saved = db.update(workspaces).set({ stores, revision: revision + 1 })
        .where(and(eq(workspaces.account, account), eq(workspaces.revision, revision)))
        .returning({ revision: workspaces.revision }).get();
      return saved?.revision ?? fail("工作区已更新，请刷新页面后再保存", 409);
    },
    session(tokenHash: string) {
      return db.select(profile).from(sessions).innerJoin(accounts, eq(sessions.account, accounts.id))
        .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expires, Date.now()), eq(accounts.disabled, false))).get();
    },
    startSession(account: string, tokenHash: string, expires: number, previous: string) {
      db.transaction(() => {
        expire(previous);
        db.insert(sessions).values({ account, tokenHash, expires }).run();
      });
    },
    list: () => db.select(profile).from(accounts).orderBy(accounts.userNameKey).all(),
    find: (key: string) => db.select({ id: accounts.id, passwordHash }).from(accounts).where(eq(userNameKey, key)).get(),
    register(userName: string, email: string, hash: string) {
      return db.transaction(tx => {
        const admin = !tx.select({ id: accounts.id }).from(accounts).limit(1).get();
        const account = tx.insert(accounts).values({
          id: randomUUID(), userName, userNameKey: userName.toLowerCase(), email, passwordHash: hash, admin,
        }).onConflictDoNothing().returning(profile).get() ?? fail("用户名或邮箱已注册", 409);
        tx.insert(workspaces).values({ account: account.id, legacy: admin, stores: admin ? legacyStores : {} }).run();
        return account;
      }, { behavior: "immediate" });
    },
    update(id: string, change: { admin?: boolean; disabled?: boolean; textLimit?: number; videoLimit?: number }) {
      return db.transaction(() => {
        const saved = db.update(accounts).set(change).where(eq(accounts.id, id)).returning(profile).get() ?? fail("账号不存在", 404);
        if (change.disabled) expireAll(id);
        return saved;
      });
    },
    setPassword(id: string, hash: string, previous: string) {
      db.transaction(() => {
        const updated = db.update(accounts).set({ passwordHash: hash })
          .where(and(eq(accounts.id, id), eq(passwordHash, previous))).returning({ id: accounts.id }).get();
        if (!updated) fail("密码已变更，请重新操作", 409);
        expireAll(id);
      });
    },
    recordText(id: string, tokens?: number) { record(id, "text", tokens); },
    mediaUsage,
    startMedia(task: string, account: string) {
      db.insert(mediaTasks).values({ task, account }).onConflictDoNothing().run();
    },
    finishMedia(task: string, tokens?: number) {
      db.transaction(() => {
        const row = mediaUsage(task);
        if (!row || row.settled) return;
        record(row.account, "media", tokens);
        db.update(mediaTasks).set({ settled: true, tokens }).where(eq(mediaTasks.task, task)).run();
      });
    },
  };
}
