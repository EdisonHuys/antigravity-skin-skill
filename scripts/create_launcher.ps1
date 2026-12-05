# Antigravity Skin - Windows 一键启用 CDP 调试端口快捷方式配置脚本
# 作用：为桌面、开始菜单与任务栏的 Antigravity 快捷方式自动附加 --remote-debugging-port=0
# 若检测到 Antigravity 已运行但未生成 DevToolsActivePort，可选提示一键平滑重启

$ErrorActionPreference = "Stop"

$flag = "--remote-debugging-port=0"
$wsh = New-Object -ComObject WScript.Shell

$shortcutCandidates = @(
    "$env:USERPROFILE\Desktop\Antigravity.lnk",
    "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Antigravity.lnk",
    "$env:APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar\Antigravity.lnk"
)

$updatedCount = 0
foreach ($lnk in $shortcutCandidates) {
    if (Test-Path $lnk) {
        $sc = $wsh.CreateShortcut($lnk)
        if ($sc.Arguments -notlike "*--remote-debugging-port*") {
            if ([string]::IsNullOrWhiteSpace($sc.Arguments)) {
                $sc.Arguments = $flag
            } else {
                $sc.Arguments = "$($sc.Arguments) $flag"
            }
            $sc.Save()
            Write-Host "✅ 已更新快捷方式：$lnk" -ForegroundColor Green
            $updatedCount++
        } else {
            Write-Host "ℹ️ 快捷方式已配置调试端口：$lnk" -ForegroundColor Cyan
        }
    }
}

if ($updatedCount -eq 0) {
    Write-Host "ℹ️ 所有已找到的 Antigravity 快捷方式均已配置好 $flag。" -ForegroundColor Cyan
}

# 检查后台守护进程是否已运行
$daemonRunning = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like "*daemon.mjs*" }

if (-not $daemonRunning) {
    $installDaemon = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Definition) "install_daemon.ps1"
    if (Test-Path $installDaemon) {
        Write-Host "🔄 正在拉起皮肤常驻守护进程..." -ForegroundColor Yellow
        & powershell -ExecutionPolicy Bypass -File $installDaemon
    }
}

# 检测当前 Antigravity 是否已带调试端口
$portFile = Join-Path $env:APPDATA "Antigravity\DevToolsActivePort"
$agRunning = Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue

if ($agRunning -and -not (Test-Path $portFile)) {
    Write-Host "⚠️ 检测到 Antigravity 正在运行，但尚未开启 CDP 调试端口（可能刚经历自动更新）。" -ForegroundColor Yellow
    Write-Host "👉 请彻底退出 Antigravity（包括右下角托盘图标），然后双击桌面 Antigravity 图标重新打开即可在 3 秒内自动挂载皮肤、汉化与 Obsidian Prism。" -ForegroundColor Green
} elseif (Test-Path $portFile) {
    Write-Host "✨ 当前 Antigravity 已开启 CDP 调试端口，换肤与 Prism 插件可随时热注入。" -ForegroundColor Green
}
