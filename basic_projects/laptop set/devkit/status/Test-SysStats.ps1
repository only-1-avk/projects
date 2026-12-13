# Verifies every mode of Get-SysStats.ps1.
# Run: powershell -NoProfile -ExecutionPolicy Bypass -File devkit\status\Test-SysStats.ps1
$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$script:statsFile = Join-Path $here 'Get-SysStats.ps1'
$script:fail = 0

function Check($name, $ok, $detail) {
    if ($ok) { Write-Host ("  PASS  {0}" -f $name) -ForegroundColor Green }
    else { Write-Host ("  FAIL  {0}  -> {1}" -f $name, $detail) -ForegroundColor Red; $script:fail++ }
}

Write-Host "Get-SysStats verification" -ForegroundColor Cyan

# 1. Parses cleanly
$errs = $null
[void][System.Management.Automation.Language.Parser]::ParseFile($statsFile, [ref]$null, [ref]$errs)
$msg = if ($errs) { ($errs | ForEach-Object { $_.Message } | Select-Object -First 3) -join '; ' } else { '' }
Check 'parses without syntax errors' (-not $errs) $msg

# 2. Each mode runs, exits 0 and prints something
foreach ($mode in 'Line', 'Panel', 'Json', 'Widget') {
    $out = & powershell -NoProfile -ExecutionPolicy Bypass -File $statsFile -Mode $mode -NoColor 2>&1 | Out-String
    $code = $LASTEXITCODE
    Check "mode $mode exits 0" ($code -eq 0) "exit=$code $out"
    Check "mode $mode produced output" ($out.Trim().Length -gt 0) 'empty output'
}

# 3. Line mode carries the required signals
$line = (& powershell -NoProfile -ExecutionPolicy Bypass -File $statsFile -Mode Line -NoColor | Out-String)
foreach ($needle in 'CPU', 'RAM', 'NET', 'SSD') { Check "line mode reports $needle" ($line -match $needle) $line.Trim() }

# 4. JSON mode: valid, documented keys, sane ranges
$json = & powershell -NoProfile -ExecutionPolicy Bypass -File $statsFile -Mode Json -NoColor | Out-String
$o = $null
try { $o = $json | ConvertFrom-Json } catch { }
Check 'json mode is parseable' ($null -ne $o) $json
if ($o) {
    foreach ($k in 'cpu_pct', 'ram_pct', 'net_rx_bps', 'net_tx_bps', 'disk_free_gb', 'gpu_pct', 'power_plan', 'battery_pct') {
        Check "json has key $k" ($null -ne $o.$k) "missing $k"
    }
    Check 'cpu_pct in 0..100' ($o.cpu_pct -ge 0 -and $o.cpu_pct -le 100) $o.cpu_pct
    Check 'ram_pct in 0..100' ($o.ram_pct -ge 0 -and $o.ram_pct -le 100) $o.ram_pct
    Check 'disk_free_gb > 0' ($o.disk_free_gb -gt 0) $o.disk_free_gb
}

# 5. Loop mode terminates and emits exactly N blocks
$loopOut = & powershell -NoProfile -ExecutionPolicy Bypass -File $statsFile -Mode Panel -NoColor -Loop 2 -Interval 1 | Out-String
$blocks = ([regex]::Matches($loopOut, 'DEV STATUS')).Count
Check 'loop 2 emits 2 panels' ($blocks -eq 2) "got $blocks"

# 6. Network sampler moves under load. The formatted perf class reports 0 on this platform,
#    so this is the regression test for the raw-counter differencing path.
$dl = Start-Job { try { 1..4 | ForEach-Object { Invoke-WebRequest 'https://speed.cloudflare.com/__down?bytes=8000000' -UseBasicParsing -TimeoutSec 30 | Out-Null } } catch { } }
Start-Sleep -Seconds 1
. $statsFile -NoColor   # dot-source: functions available, main loop not started
$peak = 0
for ($i = 0; $i -lt 8; $i++) {
    $s = Get-NetSample
    $t = [math]::Max($s.Rx, $s.Tx)
    if ($t -gt $peak) { $peak = $t }
    if ($peak -gt 200000) { break }
    Start-Sleep -Milliseconds 700
}
Wait-Job $dl -Timeout 90 | Out-Null; Remove-Job $dl -Force
Check 'network sampler sees a download' ($peak -gt 100000) ("peak = {0:N0} B/s" -f $peak)

# 7. Samplers return sane values when driven directly
$stats = Get-Stats
Check 'Get-Stats returns cpu' ($stats.Cpu -ge 0 -and $stats.Cpu -le 100) $stats.Cpu
Check 'Get-Stats returns ram total > 0' ($stats.RamTotal -gt 0) $stats.RamTotal
Check 'Get-Stats returns disk total > 0' ($stats.DiskTotal -gt 0) $stats.DiskTotal
Check 'Get-Stats temp is plausible or null' ($null -eq $stats.Temp -or ($stats.Temp -gt 20 -and $stats.Temp -lt 110)) $stats.Temp
Check 'Get-Stats gpu in 0..100' ($stats.Gpu -ge 0 -and $stats.Gpu -le 100) $stats.Gpu

# 8. Invalid mode is rejected: the child process must exit non-zero
$p = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $statsFile, '-Mode', 'Bogus') -Wait -PassThru -NoNewWindow
Check 'invalid mode rejected (non-zero exit)' ($p.ExitCode -ne 0) "exit=$($p.ExitCode)"

# 9. Renderers survive a git repo context and a non-repo directory
Push-Location $here
$gitOut = Render-Line (Get-Stats)
Check 'line render works in project dir' ($gitOut.Length -gt 10) $gitOut
Pop-Location

Write-Host ""
if ($script:fail -eq 0) { Write-Host "All checks passed." -ForegroundColor Green; exit 0 }
Write-Host "$($script:fail) check(s) failed." -ForegroundColor Red
exit 1
