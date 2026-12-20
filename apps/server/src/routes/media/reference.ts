import { stat } from "@toonflow/file";
import { Router } from "express";
import { sendFile } from "@/utils/fileHttp";
import { openReference } from "@/utils/media/referenceUrl";
import { resolveWorkspacePath } from "@/utils/workspace/files";

const maxMediaSize = 100 * 1024 * 1024;

// 免登录、只读单文件：token 本身就是凭据，上游下载参考素材时没有会话 Cookie。
// 路由挂在 /media/reference（不在 /api 下），不经过多租户入口的身份与同站校验。
export default Router().get("/:token", async (req, res, next) => {
  const data = await openReference(req.params.token);
  const { path } = await resolveWorkspacePath(data.cwd, data.path);
  const info = await stat(path);
  if (!info.isFile() || info.size > maxMediaSize) throw Object.assign(new Error("参考素材不存在"), { status: 404 });
  // 带签名的地址不能被边缘节点缓存成公开内容；只回源文件字节，不写 Cookie、不认会话。
  res.set({
    "Cache-Control": "private, no-store",
    "CDN-Cache-Control": "no-store",
    "Surrogate-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "sandbox",
    "Referrer-Policy": "no-referrer",
  });
  await sendFile(res, path, { dotfiles: "allow", cacheControl: false }, err => { if (err) next(err); });
});
