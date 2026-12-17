param(
  [ValidateSet("deploy", "start", "status", "stop", "restart")]
  [string]$action = "deploy",
  [ValidateRange(1, 65535)]
  [int]$port = 3200
)

$ErrorActionPreference = "Stop"
$entry = Join-Path $PSScriptRoot "build\server\index.js"
$serverArgs = '"{0}"' -f $entry
$url = "http://127.0.0.1:$port"
$studioUrl = "$url/#/home"

function hasLocalListener {
  return [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains $port
}

function openLocalStudio {
  # hash 路由由浏览器解析，先确认同一服务能返回 Web 入口。
  $page = Invoke-WebRequest -Uri "$url/" -Method Head -UseBasicParsing -TimeoutSec 5 -MaximumRedirection 0
  if ($page.StatusCode -ne 200 -or $page.Headers["Content-Type"] -notmatch "^text/html") {
    throw "创作台入口不可用，请检查 build\web 和 work\serverError.log。"
  }
  try {
    Start-Process -FilePath $studioUrl
  } catch {
    throw "服务已就绪，但无法打开默认浏览器。请手动访问 $studioUrl。$($_.Exception.Message)"
  }
}

function stopLocalServer([System.Diagnostics.Process]$process) {
  Stop-Process -InputObject $process
  if (!$process.WaitForExit(10000)) { throw "服务仍在退出中。" }
  Write-Host "服务已停止。"
}

$oldPath = $env:Path
$oldMode = $env:NODE_ENV
$oldPort = $env:TOONFLOW_SERVER_PORT
$oldData = $env:TOONFLOW_DATA_DIR
# 同一仓库共用 data，不能按端口分别加锁。命名对象随脚本退出释放。
$created = $false
$lockName = "Local\toonflowLocal:" + $PSScriptRoot.ToLowerInvariant().Replace("\", "/")
$serviceLock = [System.Threading.Mutex]::new($false, $lockName, [ref]$created)
Push-Location -LiteralPath $PSScriptRoot
try {
  if (!$created) { throw "当前仓库正在执行其他部署或启停操作，请稍后再试。" }
  # 只匹配当前仓库的完整入口，不能按端口或 bun.exe 名称停止服务。
  $running = @(Get-CimInstance Win32_Process -Filter "Name = 'bun.exe'" | Where-Object {
    $_.CommandLine -and $_.CommandLine.TrimEnd().EndsWith(" $serverArgs", [StringComparison]::OrdinalIgnoreCase)
  })
  if ($running.Count -gt 1) { throw "发现多个本机实例，请先确认进程归属。" }
  if (!$running.Count -and $action -in "status", "stop") {
    Write-Host "当前仓库没有由此脚本启动的服务。"
    return
  }
  if ($running.Count) {
    $process = Get-Process -Id $running[0].ProcessId
    if ($action -eq "deploy") { throw "服务正在运行。请保存工作并执行 .\deployLocal.ps1 stop 后重新部署。" }
    if ($action -eq "stop") {
      stopLocalServer $process
      return
    }
    if ($action -eq "restart") {
      # 重启本就要换进程，不能因为旧实例的端口与当前 -port 不同而中止。
      stopLocalServer $process
      $running = @()
    } else {
      # 端口来自环境变量，命令行中没有记录；同一进程还有内部服务端口，只能按指定端口核对。
      $ports = @(Get-NetTCPConnection -State Listen -OwningProcess $process.Id -ErrorAction SilentlyContinue | Select-Object -ExpandProperty LocalPort -Unique)
      if (!$ports.Count) { throw "服务进程 $($process.Id) 已在运行但未监听端口，请查看 work\serverError.log。" }
      if ($ports -notcontains $port) {
        throw "服务进程 $($process.Id) 正在监听端口 $($ports -join '、')，与 -port $port 不一致。请按实际端口启动，或先 stop 后重新启动。"
      }
      Write-Host "服务运行中，PID $($process.Id)  $studioUrl"
      if ($action -eq "start") { openLocalStudio }
      return
    }
  } elseif (hasLocalListener) {
    throw "端口 $port 已被占用，请使用 -port 指定其他端口。"
  }

  $version = (Get-Content -LiteralPath package.json -Raw -Encoding UTF8 | ConvertFrom-Json).packageManager.Split("@")[1]
  $bun = (Get-Command bun.exe -ErrorAction SilentlyContinue).Source
  if (!$bun -or (& $bun --version) -ne $version) {
    $bun = Join-Path $PSScriptRoot "work\runtime\node_modules\@oven\bun-windows-x64\bin\bun.exe"
    if (!(Test-Path -LiteralPath $bun) -or (& $bun --version) -ne $version) {
      if ($action -ne "deploy") { throw "未找到 Bun $version，请先执行 .\deployLocal.ps1 deploy。" }
      if (!(Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw "请先安装 Bun $version 或含 npm 的 Node.js。" }
      & npm.cmd install --prefix work/runtime --no-save --package-lock=false --no-audit --no-fund --ignore-scripts "@oven/bun-windows-x64@$version"
      if ($LASTEXITCODE -ne 0 -or (& $bun --version) -ne $version) { throw "安装 Bun $version 失败。" }
    }
  }
  $env:Path = "$(Split-Path -Parent $bun);$oldPath"
  $env:TOONFLOW_SERVER_PORT = "$port"
  $env:TOONFLOW_DATA_DIR = Join-Path $PSScriptRoot "data"
  if ($action -eq "deploy") {
    $env:NODE_ENV = "development"
    & $bun install --frozen-lockfile
    if ($LASTEXITCODE -ne 0) { throw "安装工作区依赖失败。" }
  }
  $env:NODE_ENV = "production"
  if ($action -ne "deploy" -and (!(Test-Path -LiteralPath $entry -PathType Leaf) -or !(Test-Path -LiteralPath "build\web\index.html" -PathType Leaf))) {
    throw "缺少构建产物，请先执行 .\deployLocal.ps1 deploy。"
  }
  & $bun apps/server/scripts/prepareLocal.ts "--$action"
  if ($LASTEXITCODE -ne 0) { throw "本机部署环境不可用。" }
  if ($action -eq "deploy") {
    & $bun run build:server --syncNodes
    if ($LASTEXITCODE -ne 0) { throw "生产构建失败，未启动服务。" }
  } else {
    & $bun apps/server/scripts/buildStandalone.ts --ensureNodes
    if ($LASTEXITCODE -ne 0) { throw "内置节点准备失败，未启动服务。请检查构建日志，必要时执行 .\deployLocal.ps1 deploy。" }
  }
  $process = Start-Process -FilePath $bun -ArgumentList $serverArgs -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput "work\server.log" -RedirectStandardError "work\serverError.log"
  $deadline = (Get-Date).AddSeconds(45)
  while (!$process.HasExited -and (Get-Date) -lt $deadline) {
    # 先用本机监听列表等待端口出现，再核对归属，避免启动期间反复查询进程端口。
    if ((hasLocalListener) -and (Get-NetTCPConnection -State Listen -LocalAddress "0.0.0.0" -LocalPort $port -OwningProcess $process.Id -ErrorAction SilentlyContinue)) {
      openLocalStudio
      Write-Host "服务已启动，PID $($process.Id)  监听 0.0.0.0:$port  本机创作台 $studioUrl"
      return
    }
    Start-Sleep -Milliseconds 300
  }
  throw "未确认服务启动，请查看 work\serverError.log 和 work\server.log。"
} finally {
  $serviceLock.Dispose()
  Pop-Location
  $env:Path = $oldPath
  $env:NODE_ENV = $oldMode
  $env:TOONFLOW_SERVER_PORT = $oldPort
  $env:TOONFLOW_DATA_DIR = $oldData
}
