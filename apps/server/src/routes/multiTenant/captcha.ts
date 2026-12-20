import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";

// 验证码答案写在 HttpOnly Cookie 里，SVG 一旦被浏览器或 CDN 缓存，图片和 Cookie 里的答案就会错位，
// 提交时必然报「图形验证码错误或已失效」。这里用多套指令明确禁止任何一层缓存：
// Cache-Control/Pragma/Expires 管浏览器与普通代理，CDN-Cache-Control 与 Surrogate-Control 管边缘节点。
// v 是前端刷新用的时间戳参数，显式声明为可选，避免字段校验把它当成未知参数拒绝。
export default Router().get("/", validateFields({ action: z.enum(["login", "register"]), v: z.string().optional() }, "query"), async (req, res) => {
  const action = req.query.action === "register" ? "register" : "login";
  // createCaptcha 同时返回SVG图片和加密答案票据：票据走响应头给新前端读取，老的 <img> 前端不受影响。
  const { svg, token } = await u.multiTenant.createCaptcha(req, res, action);
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0, no-cache=\"Set-Cookie\"",
    Pragma: "no-cache",
    Expires: "0",
    "CDN-Cache-Control": "no-store",
    "Surrogate-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Captcha-Token": token,
    // 允许前端读取票据响应头（同源下可省略，显式声明便于反向代理环境）。
    "Access-Control-Expose-Headers": "X-Captcha-Token",
  }).type("image/svg+xml").send(svg);
});
