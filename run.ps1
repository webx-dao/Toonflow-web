<#
.SYNOPSIS
管理 Windows 上的 Toonflow master。双击 manageProject.bat 或不传操作时显示菜单。
.DESCRIPTION
默认使用 work 下的 masterPreview 部署目录，没有时使用脚本所在目录。可用 -projectRoot 覆盖。
首次使用请在目标源码目录运行 bun install --frozen-lockfile。
build 完整构建，compile 只编译 Web 和 Server，test 执行两端已有的类型检查。
start 和 restart 默认打开浏览器，stop 和 restart 只停止同目录同端口的脚本实例。操作前请保存工作。
multiTenant 和 standalone 保存运行模式并自动重启。status 显示当前模式、启动配置及管理后台地址。
默认仅监听 127.0.0.1:3317。数据在目标目录的 work/masterData，日志在 build/masterServer*.log。
.EXAMPLE
.\manageProject.ps1 build
.EXAMPLE
.\manageProject.ps1 start -port 3317
.EXAMPLE
.\manageProject.ps1 test -projectRoot D:\toonflow
#>
param(
  [Parameter(Position = 0)]
  [ValidateSet("build", "compile", "start", "stop", "test", "restart", "multiTenant", "standalone", "status")]
  [string]$action,
  [ValidateRange(1, 65535)]
  [int]$port = 3317,
  [string]$projectRoot,
  [switch]$noBrowser
)

$ErrorActionPreference = "Stop"
if (!$projectRoot) {
  $projectRoot = $PSScriptRoot
  $workRoot = Join-Path $PSScriptRoot "work"
  if (Test-Path -LiteralPath $workRoot -PathType Container) {
    $previews = @(Get-ChildItem -LiteralPath $workRoot -Directory -Filter "masterPreview*" | Where-Object {
      $_.Name -match '^masterPreview[0-9a-f]{7,40}$' -and
        !(($_.Attributes) -band [System.IO.FileAttributes]::ReparsePoint) -and
        (Test-Path -LiteralPath (Join-Path $_.FullName "apps\server\scripts\buildStandalone.ts") -PathType Leaf)
    })
    if ($previews.Count -eq 1) { $projectRoot = $previews[0].FullName }
    if ($previews.Count -gt 1) {
      if ($action) { throw "存在多个 master 部署，请打开管理菜单选择，或使用 -projectRoot 指定目录。" }
      for ($i = 0; $i -lt $previews.Count; $i++) { Write-Host "$($i + 1). $($previews[$i].FullName)" }
      $selection = Read-Host "请选择本次管理的项目编号"
      if ($selection -notmatch '^[1-9][0-9]*$' -or [int]$selection -gt $previews.Count) { throw "项目编号无效。" }
      $projectRoot = $previews[[int]$selection - 1].FullName
    }
  }
}
$projectRoot = (Resolve-Path -LiteralPath $projectRoot).Path
$entry = Join-Path $projectRoot "build\server\index.js"
$serverArgs = 'run "{0}"' -f $entry
$origin = "http://127.0.0.1:$port"

if (!$action) {
  $actions = "build", "compile", "start", "stop", "test", "restart", "multiTenant", "standalone", "status"
  while ($true) {
    Write-Host "`n项目目录  $projectRoot"
    Write-Host "本机地址  $origin/"
    Write-Host "1. 完整构建（含插件）    2. 快速编译（Web 和 Server）"
    Write-Host "3. 启动创作台            4. 关闭服务"
    Write-Host "5. 测试（类型检查）      6. 重启服务"
    Write-Host "7. 开启多租户            8. 切换单机模式"
    Write-Host "9. 查看当前运行模式及管理后台地址"
    Write-Host "0. 退出菜单（保持服务运行）"
    Write-Host "切换模式会重启服务，请先保存工作。两种模式的项目和配置分别保留。"
    $choice = Read-Host "请选择 0-9"
    if ($choice -eq "0" -or $null -eq $choice) { return }
    if ($choice -notmatch '^[1-9]$') { Write-Warning "无效选择。"; continue }
    try {
      & $PSCommandPath -action $actions[[int]$choice - 1] -projectRoot $projectRoot -port $port -noBrowser:$noBrowser
    } catch {
      Write-Host $_.Exception.Message -ForegroundColor Red
    }
  }
}

function getProjectProcesses {
  Get-CimInstance Win32_Process -Filter "Name = 'bun.exe'" | Where-Object {
    $_.CommandLine -and $_.CommandLine.TrimEnd().EndsWith(" $serverArgs", [StringComparison]::OrdinalIgnoreCase)
  }
}

function getProjectListener([int]$processId) {
  Get-NetTCPConnection -State Listen -LocalAddress "127.0.0.1" -LocalPort $port -OwningProcess $processId -ErrorAction SilentlyContinue
}

function stopProjectServer([System.Diagnostics.Process]$server) {
  Stop-Process -InputObject $server
  if (!$server.WaitForExit(10000)) { throw "服务仍在退出中。" }
  Write-Host "已关闭创作台服务，端口 $port。"
}

function invokeProjectMode([string]$operation) {
  # 从目标部署加载其自身的启动配置、文件和账号模块，脚本无需复制进每个预览目录。
  $OutputEncoding = [Text.UTF8Encoding]::new($false)
  Push-Location -LiteralPath (Join-Path $projectRoot "apps\server")
  try {
    $result = Get-Content -Raw -Encoding UTF8 -LiteralPath "$PSScriptRoot\apps\server\scripts\projectMode.ts" | & $bun - $operation
    if ($LASTEXITCODE -ne 0 -or !$result) { throw "处理运行模式失败，请检查启动配置、数据库和目录权限。" }
    return ($result | ConvertFrom-Json)
  } finally {
    Pop-Location
  }
}

function initializeProjectAdmin {
  if (!(invokeProjectMode "prepare").needsAdmin) { return }
  Write-Host "首次开启需要创建管理后台账号。已配置的账号不会被重置。"
  $name = Read-Host "管理员用户名（1-64 个字符，不含空格）"
  if ($name -notmatch '^[^\s\x00-\x1f\x7f]{1,64}$') { throw "管理员用户名无效。" }
  $password = Read-Host "管理员密码（8-128 个字符）" -AsSecureString
  $confirmation = Read-Host "再次输入密码" -AsSecureString
  try {
    if ($password.Length -lt 8 -or $password.Length -gt 128) { throw "密码长度应为 8-128 个字符。" }
    $credential = [System.Net.NetworkCredential]::new($name, $password)
    if (!$credential.Password.Equals([System.Net.NetworkCredential]::new("", $confirmation).Password, [StringComparison]::Ordinal)) {
      throw "两次输入的密码不一致。"
    }
    $env:TOONFLOW_ADMIN_USER = $name
    $env:TOONFLOW_ADMIN_PASSWORD = $credential.Password
    if ((invokeProjectMode "prepare").needsAdmin) { throw "管理员尚未创建。" }
  } finally {
    $env:TOONFLOW_ADMIN_USER = $null
    $env:TOONFLOW_ADMIN_PASSWORD = $null
    $password.Dispose()
    $confirmation.Dispose()
  }
}

function getRunningMode {
  $session = Invoke-RestMethod -Uri "$origin/api/multiTenant/session" -Headers @{ Origin = $origin } -UseBasicParsing -TimeoutSec 10 -MaximumRedirection 0
  if ($session.data.enabled -isnot [bool]) { throw "无法确认运行中的服务模式。" }
  if ($session.data.enabled) { return "multiTenant" }
  return "standalone"
}

function showProjectStatus($saved, [string]$runningMode) {
  $names = @{ standalone = "单机模式"; multiTenant = "多租户模式" }
  if ($runningMode) {
    Write-Host "当前运行模式  $($names[$runningMode])"
    if ($runningMode -eq "multiTenant") { Write-Host "成员入口      $origin/" }
    else { Write-Host "创作台        $origin/#/home" }
  } else { Write-Host "当前服务未启动。" }
  Write-Host "下次启动模式  $($names[$saved.mode])"
  if ($saved.adminPath) {
    Write-Host "管理后台地址  $origin$($saved.adminPath)"
    if ($runningMode -ne "multiTenant") { Write-Host "管理后台仅在多租户模式运行时可用。" }
  } else { Write-Host "管理后台地址  首次开启多租户后生成。" }
}

function openProjectStudio([string]$mode) {
  $page = Invoke-WebRequest -Uri "$origin/" -Method Head -UseBasicParsing -TimeoutSec 5 -MaximumRedirection 0
  if ($page.StatusCode -ne 200 -or $page.Headers["Content-Type"] -notmatch "text/html") { throw "创作台页面不可用。" }
  $url = "$origin/#/home"
  if ($mode -eq "multiTenant") {
    $url = "$origin/"
    Write-Host "多租户服务已就绪，成员入口 $url。菜单 9 可查看管理后台地址。"
    if ($action -eq "multiTenant") { $url = $origin + (invokeProjectMode "inspect").adminPath }
  } else { Write-Host "创作台已就绪  $url" }
  if (!$noBrowser) {
    try { Start-Process -FilePath $url }
    catch { Write-Warning "服务已启动，浏览器未能自动打开，请使用菜单 9 查看地址。" }
  }
}

function startProjectServer([string]$expectedMode) {
  if ([System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains $port) {
    throw "端口 $port 已被占用，请改用其他 -port。"
  }
  $server = Start-Process -FilePath $bun -ArgumentList $serverArgs -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput "build\masterServer.log" -RedirectStandardError "build\masterServerError.log"
  try {
    $deadline = (Get-Date).AddSeconds(60)
    while (!$server.HasExited -and (Get-Date) -lt $deadline) {
      if ([System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains $port) {
        if (getProjectListener $server.Id) {
          if ((getRunningMode) -ne $expectedMode) { throw "服务实际运行模式与启动配置不一致。" }
          if ($expectedMode -eq "multiTenant") {
            $null = Invoke-RestMethod -Uri "$origin/api/multiTenant/ready" -UseBasicParsing -TimeoutSec 10 -MaximumRedirection 0
          }
          return
        }
      }
      Start-Sleep -Milliseconds 400
    }
    throw "未确认服务启动，请查看 $projectRoot\build\masterServerError.log。"
  } catch {
    if (!$server.HasExited) { stopProjectServer $server }
    throw
  }
}

$oldPath = $env:Path
$oldMode = $env:NODE_ENV
$oldData = $env:TOONFLOW_DATA_DIR
$oldPort = $env:TOONFLOW_SERVER_PORT
$oldLoopback = $env:TOONFLOW_SERVER_LOOPBACK
$oldRunMode = $env:TOONFLOW_MODE
$oldAdminUser = $env:TOONFLOW_ADMIN_USER
$oldAdminPassword = $env:TOONFLOW_ADMIN_PASSWORD
$created = $false
$lockName = "Local\toonflowProject:" + $projectRoot.ToLowerInvariant().Replace("\", "/")
$projectLock = [System.Threading.Mutex]::new($false, $lockName, [ref]$created)
Push-Location -LiteralPath $projectRoot
try {
  if (!$created) { throw "此目录已有管理操作正在执行。" }
  $package = Get-Content -Raw -Encoding UTF8 -LiteralPath package.json | ConvertFrom-Json
  if ($package.name -ne "toonflow" -or !(Test-Path -LiteralPath "apps/server/scripts/buildStandalone.ts")) {
    throw "请选择 Toonflow 项目根目录。"
  }
  $process = $null
  if ($action -ne "test") {
    $running = @(getProjectProcesses)
    if ($running.Count -gt 1) { throw "同一目录有多个服务，请先核对进程。" }
    if ($running.Count) {
      if ($action -in "build", "compile") { throw "请先保存工作并关闭服务，再执行构建或编译。" }
      $process = Get-Process -Id $running[0].ProcessId
      if (!(getProjectListener $process.Id)) { throw "服务 PID $($process.Id) 未监听 127.0.0.1:$port，请核对 -port。" }
      if ($action -eq "start") { openProjectStudio (getRunningMode); return }
      if ($action -eq "stop") { stopProjectServer $process; return }
    }
    if ($action -eq "stop") { Write-Host "此目录没有由本脚本启动的服务。"; return }
  }

  $version = $package.packageManager.Split("@")[1]
  $bun = (Get-Command bun.exe -ErrorAction SilentlyContinue).Source
  if (!$bun -or (& $bun --version) -ne $version) {
    $bun = Join-Path $PSScriptRoot "work\runtime\node_modules\@oven\bun-windows-x64\bin\bun.exe"
    if (!(Test-Path -LiteralPath $bun) -or (& $bun --version) -ne $version) { throw "请先安装 Bun $version。" }
  }
  $env:Path = "$(Split-Path -Parent $bun);$oldPath"
  if (!(Test-Path -LiteralPath "node_modules/@toonflow/file") -or !(Test-Path -LiteralPath "apps/web/node_modules/@toonflow/multi-tenant-scaffold")) {
    throw "请在 $projectRoot 先运行 bun install --frozen-lockfile。"
  }
  if ($action -eq "test") {
    $failed = @()
    foreach ($app in "server", "web") {
      & $bun run --cwd "apps/$app" typecheck
      if ($LASTEXITCODE -ne 0) { $failed += $app; Write-Host "$app 类型检查失败。" }
      else { Write-Host "$app 类型检查通过。" }
    }
    if ($failed.Count) { throw "类型检查失败：$($failed -join ', ')" }
    return
  }

  $env:NODE_ENV = "production"
  if ($action -eq "build") {
    & $bun --bun run build:server
    if ($LASTEXITCODE -ne 0) { throw "完整构建失败。" }
    Write-Host "完整构建完成。"
    return
  }
  if ($action -eq "compile") {
    foreach ($app in "web", "server") {
      & $bun --bun run --cwd "apps/$app" build
      if ($LASTEXITCODE -ne 0) { throw "$app 编译失败。" }
    }
    Write-Host "Web 和 Server 编译完成，未重建节点插件。"
    return
  }

  # 运行模式以 startup.json 为准。清除启动凭据，防止服务重启时重置管理员密码。
  $env:TOONFLOW_MODE = $null
  $env:TOONFLOW_ADMIN_USER = $null
  $env:TOONFLOW_ADMIN_PASSWORD = $null
  $env:TOONFLOW_SERVER_LOOPBACK = "1"
  $env:TOONFLOW_SERVER_PORT = "$port"
  $env:TOONFLOW_DATA_DIR = Join-Path $projectRoot "work\masterData"
  $saved = invokeProjectMode "inspect"
  $runningMode = if ($process) {
    try { getRunningMode }
    catch {
      if ($action -ne "restart") { throw }
      Write-Warning "当前服务未能响应，将按已保存的模式重启。"
    }
  }
  if ($action -eq "status") { showProjectStatus $saved $runningMode; return }

  foreach ($file in "build/server/index.js", "build/server/startSite.js", "build/web/index.html", "build/nodes/*.umd.js") {
    if (!(Test-Path -Path $file -PathType Leaf)) { throw "缺少 master 构建产物 $file，请先执行 build。" }
  }
  # 两种模式均保持原有的本机访问范围。
  if ($env:TOONFLOW_DATABASE -or $env:TOONFLOW_STORAGE -or $env:TOONFLOW_PROJECTS_DIR) {
    throw "环境变量指定了其他数据库、存储或项目路径。为保持测试数据隔离，请在未设置这些变量的终端中启动。"
  }
  if (!$process -and [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains $port) {
    throw "端口 $port 已被占用，请改用其他 -port。"
  }
  $switching = $action -in "multiTenant", "standalone"
  # PowerShell 操作名不区分大小写，写入启动配置时使用服务端的标准名称。
  $targetMode = if (!$switching) { $saved.mode } elseif ($action -eq "multiTenant") { "multiTenant" } else { "standalone" }
  if ($targetMode -eq "multiTenant") {
    foreach ($module in "installed.json", "identity.server.umd.cjs", "adminShell.mt.js", "memberShell.mt.js", "bundled/*/manifest.json") {
      if (!(Test-Path -Path "build/multiTenant/$module" -PathType Leaf)) { throw "缺少多租户模块 $module，请先完整构建。" }
    }
    initializeProjectAdmin
  }
  if ($switching -and $runningMode -eq $targetMode -and $saved.mode -eq $targetMode) {
    showProjectStatus $saved $runningMode
    return
  }
  if ($process) { stopProjectServer $process }
  try {
    if ($switching) { $null = invokeProjectMode $targetMode }
    startProjectServer $targetMode
  } catch {
    $reason = $_.Exception.Message
    if ($switching -or ($runningMode -and $runningMode -ne $targetMode)) {
      $previous = if ($runningMode) { $runningMode } else { $saved.mode }
      try {
        $null = invokeProjectMode $previous
        if ($runningMode) { startProjectServer $previous }
      } catch {
        throw "切换失败（$reason），恢复原模式也失败，请检查 $projectRoot\build\masterServerError.log。"
      }
      throw "切换失败，已恢复原模式。$reason"
    }
    throw
  }
  openProjectStudio $targetMode
} finally {
  Pop-Location
  $projectLock.Dispose()
  $env:Path = $oldPath
  $env:NODE_ENV = $oldMode
  $env:TOONFLOW_DATA_DIR = $oldData
  $env:TOONFLOW_SERVER_PORT = $oldPort
  $env:TOONFLOW_SERVER_LOOPBACK = $oldLoopback
  $env:TOONFLOW_MODE = $oldRunMode
  $env:TOONFLOW_ADMIN_USER = $oldAdminUser
  $env:TOONFLOW_ADMIN_PASSWORD = $oldAdminPassword
}
