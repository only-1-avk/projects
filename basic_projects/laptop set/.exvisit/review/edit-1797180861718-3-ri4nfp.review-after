# Read-only developer health check. Changes nothing. Safe to run daily.
# Run: powershell -NoProfile -ExecutionPolicy Bypass -File devkit\maintenance\Invoke-DevCheck.ps1
$ErrorActionPreference = 'SilentlyContinue'
$rows = New-Object System.Collections.Generic.List[object]
function Add($area, $status, $detail) { $rows.Add([pscustomobject]@{ Area = $area; Status = $status; Detail = $detail }) }

# Disk headroom: SSD needs ~15% free for stable performance and room for updates.
$c = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
$freePct = [math]::Round($c.FreeSpace / $c.Size * 100, 1)
$freeGb = [math]::Round($c.FreeSpace / 1GB, 1)
$st = if ($freeGb -lt 30) { 'FAIL' } elseif ($freePct -lt 15) { 'WARN' } else { 'OK' }
Add 'C: free space' $st "$freeGb GB free ($freePct%)"

# Memory: this machine has 8 GB single-channel. Sustained >90% means swapping and slow builds.
$os = Get-CimInstance Win32_OperatingSystem
$ramPct = [math]::Round(($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / $os.TotalVisibleMemorySize * 100, 1)
Add 'RAM in use' $(if ($ramPct -ge 90) { 'WARN' } else { 'OK' }) "$ramPct% (8 GB installed)"

# Defender real-time protection (read-only query; no changes)
$mp = Get-MpComputerStatus
if ($mp) {
    Add 'Defender realtime' $(if ($mp.RealTimeProtectionEnabled) { 'OK' } else { 'WARN' }) "enabled=$($mp.RealTimeProtectionEnabled); signatures $($mp.AntivirusSignatureAge) day(s) old"
} else { Add 'Defender realtime' 'INFO' 'status not readable without elevation' }

# Pending Windows updates are checked by the Settings UI; here we only report last install time.
$hf = Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 1
if ($hf) { $days = [int]((Get-Date) - $hf.InstalledOn).TotalDays; Add 'Last Windows update' $(if ($days -gt 45) { 'WARN' } else { 'OK' }) "$($hf.HotFixID) installed $days day(s) ago" }

# Battery health: design vs full-charge capacity (both from the battery class, read-only)
$fc = Get-CimInstance -Namespace root\wmi -ClassName BatteryFullChargedCapacity
$dc = Get-CimInstance -Namespace root\wmi -ClassName BatteryStaticData
if ($fc -and $dc) {
    $h = [math]::Round($fc.FullChargedCapacity / $dc.DesignedCapacity * 100, 0)
    Add 'Battery health' $(if ($h -lt 70) { 'WARN' } else { 'OK' }) "$h% of design capacity"
} else { Add 'Battery health' 'INFO' 'not exposed by this firmware' }

# Thermal + power
$pl = (powercfg /getactivescheme) -replace '.*\((.*)\).*', '$1'
Add 'Power plan' 'INFO' $pl

# Developer tools present on PATH
foreach ($t in 'git', 'node', 'python', 'winget', 'code', 'docker', 'ollama') {
    $cmd = Get-Command $t
    Add "tool: $t" $(if ($cmd) { 'OK' } else { 'INFO' }) $(if ($cmd) { $cmd.Source } else { 'not on PATH' })
}

# Git identity and commit signing hygiene (shows presence only, never values of secrets)
$gName = git config --global user.name
Add 'git identity' $(if ($gName) { 'OK' } else { 'WARN' }) $(if ($gName) { 'user.name set' } else { 'user.name not set' })
$autocrlf = git config --global core.autocrlf
Add 'git autocrlf' $(if ($autocrlf) { 'OK' } else { 'INFO' }) "core.autocrlf=$autocrlf"

# Local AI server reachable?
try { $v = Invoke-RestMethod 'http://127.0.0.1:11434/api/version' -TimeoutSec 3; Add 'Ollama server' 'OK' "running v$($v.version) on :11434" }
catch { Add 'Ollama server' 'INFO' 'not running (start it on demand)' }

# Repos with uncommitted work in the usual project folder (edit the path to your own)
$root = Join-Path $env:USERPROFILE 'dev'
if (-not (Test-Path $root)) { $root = (Get-Location).Path }
$dirty = Get-ChildItem $root -Directory -ErrorAction SilentlyContinue | Where-Object { Test-Path (Join-Path $_.FullName '.git') } | ForEach-Object {
    $n = (git -C $_.FullName status --porcelain 2>$null | Measure-Object).Count
    if ($n -gt 0) { "$($_.Name)=$n" }
}
Add 'repos with uncommitted work' $(if ($dirty) { 'WARN' } else { 'OK' }) $(if ($dirty) { $dirty -join ', ' } else { "none under $root" })

$rows | Format-Table -AutoSize | Out-String -Width 200
$warn = @($rows | Where-Object { $_.Status -in 'WARN', 'FAIL' }).Count
Write-Host ("{0} warning(s). Read-only: no settings were changed." -f $warn)
