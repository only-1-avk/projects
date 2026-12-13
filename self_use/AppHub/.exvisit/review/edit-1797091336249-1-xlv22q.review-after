# AppHub uninstaller. Removes the program, its shortcuts and its startup entry.
# Only touches files that belong to AppHub; no app is ever uninstalled.
#
#   Uninstall.cmd            keeps your groups (%APPDATA%\AppHub)
#   Uninstall.cmd /all       also deletes your groups and widgets
$ErrorActionPreference = 'Continue'
$all = ($args -contains '/all') -or ($args -contains '--all')

$appDir  = Join-Path $env:LOCALAPPDATA 'AppHub'
$exe     = Join-Path $appDir 'AppHub.exe'
$dataDir = Join-Path $env:APPDATA 'AppHub'
$menu    = [Environment]::GetFolderPath('Programs')
$desktop = [Environment]::GetFolderPath('Desktop')
$startup = [Environment]::GetFolderPath('Startup')

# 1. Stop the running copy (only AppHub.exe).
Get-Process AppHub -ErrorAction SilentlyContinue | ForEach-Object {
    try { $_.Kill(); $_.WaitForExit(5000) } catch { }
}
Start-Sleep -Milliseconds 500

# 2. Remove every shortcut that points at our exe, plus the ones we know by name.
$shell = New-Object -ComObject WScript.Shell
foreach ($dir in @($desktop, $menu, $startup)) {
    if (-not (Test-Path $dir)) { continue }
    Get-ChildItem $dir -Filter '*.lnk' -ErrorAction SilentlyContinue | ForEach-Object {
        $target = $null
        try { $target = $shell.CreateShortcut($_.FullName).TargetPath } catch { }
        if ($target -and ($target -eq $exe -or $target -like (Join-Path $appDir '*'))) {
            Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
        }
    }
}
foreach ($name in @('App Search', 'AppHub')) {
    foreach ($dir in @($desktop, $menu, $startup)) {
        $p = Join-Path $dir ($name + '.lnk')
        if (Test-Path $p) { Remove-Item $p -Force -ErrorAction SilentlyContinue }
    }
}

# 3. Remove the program.
if (Test-Path $appDir) { Remove-Item $appDir -Recurse -Force -ErrorAction SilentlyContinue }

# 4. Groups and widget positions: kept unless /all.
if ($all) {
    if (Test-Path $dataDir) { Remove-Item $dataDir -Recurse -Force -ErrorAction SilentlyContinue }
    Write-Host 'AppHub removed, including your groups and widget layout.'
} else {
    Write-Host ('AppHub removed. Your groups are kept in ' + $dataDir)
    Write-Host 'Run Uninstall.cmd /all to delete those as well.'
}
Write-Host 'No applications were uninstalled.'
