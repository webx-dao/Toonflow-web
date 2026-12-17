// 仅加载构建产物，校验压缩文件与当前版本匹配后再交给浏览器的模块加载器。
export async function loadDiagramModule(url: string, integrity: string) {
  const response = await fetch(url, { integrity, mode: "same-origin" });
  if (!response.ok || !response.body) throw new Error(`图表模块加载失败（HTTP ${response.status}）`);
  const source = response.body.pipeThrough(new DecompressionStream("gzip"));
  const moduleUrl = URL.createObjectURL(await new Response(source, { headers: { "Content-Type": "text/javascript" } }).blob());
  try {
    return await import(/* @vite-ignore */ moduleUrl);
  } finally {
    URL.revokeObjectURL(moduleUrl);
  }
}
