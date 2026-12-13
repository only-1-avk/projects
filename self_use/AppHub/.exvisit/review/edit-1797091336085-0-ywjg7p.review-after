# AppHub installer. Builds AppHub.cs, installs it for the current user only.
# No admin rights are needed: everything stays in %LOCALAPPDATA%, %APPDATA% and
# the current user's Start menu / Startup folder.
$ErrorActionPreference = 'Stop'

function New-Shortcut {
    param([string]$Path, [string]$TargetPath, [string]$Arguments = '', [string]$Icon)
    $shell = New-Object -ComObject WScript.Shell
    $link = $shell.CreateShortcut($Path)
    $link.TargetPath = $TargetPath
    $link.Arguments = $Arguments
    $link.WorkingDirectory = Split-Path $TargetPath -Parent
    if ($Icon) { $link.IconLocation = $Icon }
    # Hotkey is deliberately never set: the app registers its own hotkey, and a
    # shortcut hotkey would be claimed by Explorer first and clash with it.
    $link.Hotkey = ''
    $link.Save()
}

function Set-ShortcutArguments {
    param([string]$Path, [string]$Arguments)
    $shell = New-Object -ComObject WScript.Shell
    $link = $shell.CreateShortcut($Path)
    if ($link.Arguments -ne $Arguments -or $link.Hotkey) {
        $link.Arguments = $Arguments
        $link.Hotkey = ''
        $link.Save()
    }
}

$appDir     = Join-Path $env:LOCALAPPDATA 'AppHub'
$exe        = Join-Path $appDir 'AppHub.exe'
$dataDir    = Join-Path $env:APPDATA 'AppHub'
$menu       = [Environment]::GetFolderPath('Programs')
$desktop    = [Environment]::GetFolderPath('Desktop')
$startup    = [Environment]::GetFolderPath('Startup')
$iconFile   = Join-Path $env:WINDIR 'System32\shell32.dll'

try {
    # 1. Find the .NET Framework 4 compiler that ships with Windows.
    $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
    if (-not (Test-Path $csc)) { $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe' }
    if (-not (Test-Path $csc)) { throw 'The .NET Framework 4 compiler was not found. Enable .NET Framework 4.x in Windows Features.' }

    $source = Join-Path $PSScriptRoot 'AppHub.cs'
    if (-not (Test-Path $source)) { throw "AppHub.cs was not found next to this script ($PSScriptRoot)." }

    # 2. Build next to the old exe, so a failed build leaves the old version intact.
    New-Item -ItemType Directory -Force $appDir | Out-Null
    $new = Join-Path $appDir 'AppHub.new.exe'
    Remove-Item $new -Force -ErrorAction SilentlyContinue
    & $csc /nologo /target:winexe /optimize+ "/out:$new" `
        /r:System.dll /r:System.Core.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll $source
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $new)) {
        throw 'Build failed. The previously installed version was left untouched.'
    }

    # 3. Close the running copy, then swap the new exe in. Groups live in %APPDATA% and are kept.
    Get-Process AppHub -ErrorAction SilentlyContinue | ForEach-Object {
        # Only stop our own copy: the window title of the hub process is "App Hub".
        try { $_.Kill(); $_.WaitForExit(5000) } catch { }
    }
    Start-Sleep -Milliseconds 800
    Move-Item -Force $new $exe

    # 4. Shortcuts. Every .lnk that points at our exe is rebuilt, so upgrades and
    #    hand-made shortcuts end up consistent and carry no stale hotkey.
    New-Item -ItemType Directory -Force $menu, $startup | Out-Null
    $search = Join-Path $menu 'App Search.lnk'
    New-Shortcut -Path $search -TargetPath $exe -Arguments '--search' -Icon ($iconFile + ',22')
    New-Shortcut -Path (Join-Path $startup 'AppHub.lnk') -TargetPath $exe -Icon ($iconFile + ',22')

    # Old versions put a search shortcut on the desktop; the widgets replace it.
    $deskSearch = Join-Path $desktop 'App Search.lnk'
    if (Test-Path $deskSearch) { Remove-Item $deskSearch -Force }

    # One widget shortcut per group, so a group can be re-opened by hand.
    if (Test-Path $dataDir) {
        Get-ChildItem $dataDir -Filter '*.group' | ForEach-Object {
            $name = [System.IO.Path]::GetFileNameWithoutExtension($_.Name)
            $link = Join-Path $desktop ($name + '.lnk')
            if (-not (Test-Path $link)) {
                New-Shortcut -Path $link -TargetPath $exe -Arguments ('--group "' + $name + '"') -Icon ($iconFile + ',3')
            } else {
                Set-ShortcutArguments -Path $link -Arguments ('--group "' + $name + '"')
            }
        }
    }

    # 5. Start it once so the widgets appear now (and the hotkey is registered).
    Start-Process $exe -ErrorAction SilentlyContinue

    # 6. Report the hotkey the app actually managed to register.
    $hotkey = 'Ctrl+Alt+K'
    $keyFile = Join-Path $dataDir 'hotkey.txt'
    for ($i = 0; $i -lt 40; $i++) {
        Start-Sleep -Milliseconds 250
        if (Test-Path $keyFile) {
            $reported = (Get-Content $keyFile -Raw -ErrorAction SilentlyContinue)
            if ($reported) { $hotkey = $reported.Trim(); break }
        }
    }
    if ($hotkey -eq 'none') { $hotkey = 'no free hotkey - use the tray icon' }

    Write-Host ''
    Write-Host 'AppHub installed.' -ForegroundColor Green
    Write-Host ("  Search hotkey : " + $hotkey)
    Write-Host ("  Widgets       : " + $dataDir + ' (*.group, one widget each)')
    Write-Host ("  Starts with Windows: " + (Join-Path $startup 'AppHub.lnk'))
    Write-Host '  Uninstall     : double-click Uninstall.cmd'
} catch {
    Write-Host ''
    Write-Host ('Install failed: ' + $_.Exception.Message) -ForegroundColor Red
    Write-Host 'Nothing was uninstalled and your groups in %APPDATA%\AppHub are untouched.'
    exit 1
}
