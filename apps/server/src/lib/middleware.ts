import type { Request, Response, NextFunction } from "express";
import { posix } from "node:path";
import { z } from "zod";
import { error } from "./responseFormat";
import { t, translateMessage, validationOptions } from "./i18n";

export function accessPath(req: Request) {
  const raw = req.path;
  let decoded: string;
  try { decoded = decodeURIComponent(raw); }
  catch { throw Object.assign(new Error("请求路径无效"), { status: 400 }); }
  const normalized = posix.normalize(decoded.replaceAll("\\", "/"));
  const protectedPath = /^\/(api|mcp|a2a)(?:\/|$|%)/i;
  if (![raw, decoded, normalized].some(path => protectedPath.test(path))) return null;
  // Express 路由默认忽略大小写、接受尾斜线；接口路径不需要编码、反斜线或点目录，拒绝歧义再按同一规则授权。
  if (raw !== decoded || /[^\x21-\x7e]|\\/.test(raw) || raw.includes("//") || raw.split("/").some(part => part === "." || part === "..")) {
    throw Object.assign(new Error("请求路径无效"), { status: 400 });
  }
  return decoded.toLowerCase().replace(/\/+$/, "");
}

export function validateFields(
  shape: Record<string, z.ZodType>,
  source: "body" | "query" | "params" = "body", // 默认校验 body
) {
  const schema = z.object(shape);

  return (req: Request, res: Response, next: NextFunction) => {
    const data = req[source];
    const parseResult = schema.safeParse(data, validationOptions());
    if (!parseResult.success) {
      const errors = parseResult.error.issues.map((issue) => t`字段 ${issue.path.join(".")} ${translateMessage(issue.message)}`);
      console.error(errors);
      return res.status(400).json(error("参数错误", errors));
    }
    next();
  };
}
