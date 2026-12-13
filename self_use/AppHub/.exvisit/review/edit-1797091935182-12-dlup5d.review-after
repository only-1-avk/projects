param(
    [Parameter(Mandatory=$true)][string]$Exe,
    [string]$Data,
    [string]$Evidence = 'C:\STACK\dev\projects\self_use\AppHub\_evidence',
    [switch]$KeepRunning
)
# Starts AppHub with an isolated data folder and reports what it actually does:
# widgets per group, positions, hotkey registration, idle CPU, memory.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $here 'ui_lib.ps1')
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;
public class TB {
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern IntPtr FindWindow(string c,string t);
 [DllImport("user32.dll")] public static extern IntPtr PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);
}
'@
Get-Process AppHub -EA 0 | ForEach-Object { try { $_.Kill() } catch {} }
Start-Sleep -Milliseconds 700

if ($Data) { $env:APPHUB_DATA = $Data }
$proc = Start-Process -FilePath $Exe -PassThru
Start-Sleep -Seconds 4
$proc.Refresh()

$p = Get-Process AppHub -EA 0 | Select-Object -First 1
"process: id={0} alive={1}" -f $p.Id, (-not $p.HasExited)
"memory: {0:N1} MB working set / {1:N1} MB private" -f ($p.WorkingSet64/1MB), ($p.PrivateMemorySize64/1MB)

$t0 = $p.TotalProcessorTime.TotalMilliseconds
Start-Sleep -Seconds 8
$p.Refresh()
$t1 = $p.TotalProcessorTime.TotalMilliseconds
"idle CPU over 8s: {0:N0} ms ({1:N2}% of one core)" -f ($t1-$t0), (($t1-$t0)/8000*100)
"threads: {0}, handles: {1}" -f $p.Threads.Count, $p.HandleCount

"`nvisible top-level windows:"
$rows = @()
foreach ($h in [H]::Owned($p.Id)) {
    if (-not [H]::IsWindowVisible($h)) { continue }
    $r = New-Object 'H+RECT'
    [H]::GetWindowRect($h, [ref]$r) | Out-Null
    $rows += [pscustomobject]@{ Title = [H]::Text($h); X = $r.L; Y = $r.T; W = ($r.R - $r.L); Hgt = ($r.B - $r.T) }
}
$rows | Format-Table -AutoSize | Out-String | Write-Output

# overlapping pair detection
$overlaps = 0
for ($i = 0; $i -lt $rows.Count; $i++) {
    for ($j = $i + 1; $j -lt $rows.Count; $j++) {
        $a = $rows[$i]; $b = $rows[$j]
        if ($a.X -lt ($b.X + $b.W) -and $b.X -lt ($a.X + $a.W) -and $a.Y -lt ($b.Y + $b.Hgt) -and $b.Y -lt ($a.Y + $a.Hgt)) {
            $overlaps++
            "OVERLAP: '{0}' and '{1}'" -f $a.Title, $b.Title
        }
    }
}
"overlapping widget pairs: $overlaps"

$hk = Join-Path $Data 'hotkey.txt'
if (Test-Path $hk) { "hotkey file: " + (Get-Content $hk -Raw).Trim() } else { 'hotkey file: missing' }

if (-not $KeepRunning) { }
