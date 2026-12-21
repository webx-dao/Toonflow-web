import { Router } from "express";
import { stat } from "@toonflow/file";
import { resolveWorkspacePath } from "@/utils/workspace/files";
import { maxReferenceSize, openReference } from "@/utils/media/referenceUrl";
import { sendFile } from "@/utils/fileHttp";

// 免登录、带时效签名的只读单文件路由：上游生成服务凭 URL 取参考素材，不走 multiTenantAccess 的会话鉴权。
const route = Router();

route.get("/:token", async (req, res, next) => {
  const signed = await openReference(req.params.token);
  const { path } = await resolveWorkspacePath(signed.cwd, signed.path);
  const info = await stat(path);
  if (!info.isFile() || info.size > maxReferenceSize) throw Object.assign(new Error("参考素材不存在"), { status: 404 });
  res.set({
    "Cache-Control": "private, no-store",
    "CDN-Cache-Control": "no-store",
    "Surrogate-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "sandbox",
    "Referrer-Policy": "no-referrer",
  });
  await sendFile(res, path, { dotfiles: "allow", cacheControl: false }, error => { if (error) next(error); });
});

export default route;
