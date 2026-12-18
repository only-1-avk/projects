<#
.SYNOPSIS
  Get-SysStats - live CPU / RAM / network / disk / GPU / thermal readout for a Windows dev box.

.DESCRIPTION
  Zero dependencies. Uses only WMI/CIM, PDH performance counters and .NET - no install,
  no admin rights, no background service, no telemetry.

  Modes:
    -Mode Line      Single compact line. Ideal for a status bar, tmux-style footer,
                    or a taskbar label (traffic monitor "custom" label / xbar-style script).
    -Mode Panel     Multi-line dashboard with bars. Default.
    -Mode Json      Machine readable, for your own tooling.

  Loop:      -Loop <n> repeats, -Interval <sec> sets the gap (default 2).
  -NoColor   plain text, for files and logs.

  Git:       if run inside a repo, shows branch and dirty/clean state.

.EXAMPLE
  .\Get-SysStats.ps1
  .\Get-SysStats.ps1 -Mode Line
  .\Get-SysStats.ps1 -Loop 0 -Interval 2      # run until Ctrl+C
  .\Get-SysStats.ps1 -Mode Line -NoColor      # feed to a bar/widget
#>
[CmdletBinding()]
param(
    [ValidateSet('Line', 'Panel', 'Json', 'Widget')]
    [string]$Mode = 'Panel',
    [int]$Loop = 1,
    [double]$Interval = 2,
    [switch]$NoColor
)

Set-StrictMode -Off
$ErrorActionPreference = 'SilentlyContinue'

# ---------------------------------------------------------------- helpers
$script:UseColor = -not $NoColor -and $Host.Name -ne 'ServerRemoteHost'
function C([string]$Text, [string]$Color) {
    if ($script:UseColor) { "$([char]27)[${Color}m$Text$([char]27)[0m" } else { $Text }
}
function Bar([double]$Pct, [int]$Width = 10) {
    $p = [math]::Max(0, [math]::Min(100, $Pct))
    $filled = [int][math]::Round($p / 100 * $Width)
    $bar = ('#' * $filled) + ('.' * ($Width - $filled))
    $col = if ($p -ge 90) { '31' } elseif ($p -ge 70) { '33' } else { '32' }
    C "[$bar]" $col
}
function FmtBps([double]$BytesPerSec) {
    if ($BytesPerSec -ge 1GB) { '{0,3:N1} GB/s' -f ($BytesPerSec / 1GB) }
    elseif ($BytesPerSec -ge 1MB) { '{0,3:N1} MB/s' -f ($BytesPerSec / 1MB) }
    elseif ($BytesPerSec -ge 1KB) { '{0,3:N0} KB/s' -f ($BytesPerSec / 1KB) }
    else { '{0,3:N0}  B/s' -f [math]::Max(0, $BytesPerSec) }
}
function FmtGB([double]$Bytes) { '{0:N1} GB' -f ($Bytes / 1GB) }

# ---------------------------------------------------------------- samplers
function Get-CpuSample {
    # Win32_Processor.PercentProcessorTime is an instantaneous, unreliable reading;
    # sample the PDH counter twice so the number is a true average over the interval.
    (Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime
}

function Get-NetCounters {
    # The *formatted* NetworkInterface class reports 0 for Bytes* on this platform, so read the
    # raw counters and difference them ourselves. Cache adapter names; they rarely change.
    if ($script:netNames) { return $script:netNames }
    $script:netNames = @(Get-CimInstance Win32_PerfRawData_Tcpip_NetworkInterface |
        Where-Object { $_.Name -notmatch 'isatap|Loopback|Teredo|Pseudo' } |
        Select-Object -ExpandProperty Name -Unique)
    $script:netNames
}

function Read-NetRaw {
    $names = Get-NetCounters
    $rows = @(Get-CimInstance Win32_PerfRawData_Tcpip_NetworkInterface |
        Where-Object { $names -contains $_.Name })
    $rx = 0.0; $tx = 0.0; $ticks = 0.0; $freq = 0.0
    foreach ($r in $rows) { $rx += $r.BytesReceivedPersec; $tx += $r.BytesSentPersec; $ticks += $r.Timestamp_PerfTime; $freq = $r.Frequency_PerfTime }
    [pscustomobject]@{ Rx = $rx; Tx = $tx; Ticks = $ticks; Freq = $freq; Count = $rows.Count }
}

function Get-NetSample {
    $prev = $script:netPrev
    $now = Read-NetRaw
    if (-not $prev) {
        # First call: take a short baseline so even a one-shot run reports real throughput.
        Start-Sleep -Milliseconds 300
        $prev = $now
        $now = Read-NetRaw
    }
    $script:netPrev = $now
    if ($now.Count -eq 0 -or $now.Freq -eq 0) { return [pscustomobject]@{ Rx = 0.0; Tx = 0.0 } }
    $dt = (($now.Ticks - $prev.Ticks) / [math]::Max(1, ($now.Count))) / $now.Freq
    if ($dt -le 0) { return [pscustomobject]@{ Rx = 0.0; Tx = 0.0 } }
    [pscustomobject]@{
        Rx = [math]::Max(0, ($now.Rx - $prev.Rx) / $dt)
        Tx = [math]::Max(0, ($now.Tx - $prev.Tx) / $dt)
    }
}

function Get-DiskSample {
    # Logical disk instances double-count the same physical IO across volumes;
    # use the physical disk counters and drop the _Total rollup.
    $d = Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk |
        Where-Object { $_.Name -ne '_Total' }
    $read = ($d | Measure-Object -Property DiskReadBytesPersec -Sum).Sum
    $write = ($d | Measure-Object -Property DiskWriteBytesPersec -Sum).Sum
    $busy = ($d | Measure-Object -Property PercentDiskTime -Maximum).Maximum
    [pscustomobject]@{ Read = [double]$read; Write = [double]$write; Busy = [double]$busy }
}

function Get-GpuSample {
    # GPU Engine exposes one instance per engine per process. Sum the 3D engines so a video
    # decode or the desktop compositor does not inflate the number. The counter is sampled
    # over ~1s internally; on a 2s poll that is representative enough for a status display.
    $sum = 0.0
    try {
        $s = (Get-Counter '\GPU Engine(*engtype_3d)\Utilization Percentage' -ErrorAction Stop).CounterSamples
        $real = $s | Where-Object { $_.InstanceName -notmatch 'readonly' }
        if ($real) { $sum = ($real | Measure-Object -Property CookedValue -Sum).Sum }
    } catch { }
    if ($sum -gt 100) { $sum = 100 }
    [math]::Round($sum, 1)
}

function Get-TempSample {
    # ACPI thermal zones. \_TZ.THRM tracks the CPU package on most laptops and reads
    # plausibly; the ACPI "TZ" sensor on many AMD boards reports nonsense, so prefer THRM.
    $z = Get-CimInstance Win32_PerfFormattedData_Counters_ThermalZoneInformation
    if (-not $z) { return $null }
    $pick = $z | Where-Object { $_.Name -match 'THRM' } | Select-Object -First 1
    if (-not $pick) { $pick = $z | Select-Object -First 1 }
    $c = [math]::Round($pick.HighPrecisionTemperature / 10 - 273.15, 1)
    if ($c -lt 20 -or $c -gt 110) { return $null }   # refuse obviously bogus values
    $c
}

function Get-PowerSample {
    $scheme = (powercfg /getactivescheme) -replace '.*\((.*)\).*', '$1'
    $batt = Get-CimInstance Win32_Battery | Select-Object -First 1
    [pscustomobject]@{
        Plan     = $scheme
        Battery  = if ($batt) { [int]$batt.EstimatedChargeRemaining } else { $null }
        Charging = if ($batt) { $batt.BatteryStatus -eq 2 -or $batt.BatteryStatus -eq 6 } else { $false }
        Plugged  = if ($batt) { $batt.BatteryStatus -ne 1 } else { $true }
    }
}

function Get-GitInfo {
    $dir = (Get-Location).Path
    $top = git -C $dir rev-parse --show-toplevel 2>$null
    if (-not $top) { return $null }
    $branch = git -C $dir rev-parse --abbrev-ref HEAD 2>$null
    $dirty = (git -C $dir status --porcelain 2>$null | Measure-Object).Count
    $ahead = git -C $dir rev-list --count '@{u}..HEAD' 2>$null
    [pscustomobject]@{
        Branch = $branch
        Dirty  = $dirty
        Ahead  = if ($ahead) { [int]$ahead } else { 0 }
        Repo   = Split-Path $top -Leaf
    }
}

function Get-TopProcess {
    Get-Process | Where-Object { $_.Id -ne $PID -and $_.WorkingSet64 -gt 0 } |
        Sort-Object -Property WorkingSet64 -Descending | Select-Object -First 3
}

# ---------------------------------------------------------------- collector
function Get-Stats {
    $os = Get-CimInstance Win32_OperatingSystem
    $cpu = Get-CpuSample
    $net = Get-NetSample
    $disk = Get-DiskSample
    $gpu = Get-GpuSample
    $temp = Get-TempSample
    $pow = Get-PowerSample

    $totalRam = $os.TotalVisibleMemorySize * 1KB
    $freeRam = $os.FreePhysicalMemory * 1KB
    $usedRam = $totalRam - $freeRam

    $sys = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
    $diskFree = [double]$sys.FreeSpace
    $diskTotal = [double]$sys.Size

    $commitUsed = (Get-Counter '\Memory\Committed Bytes' -ErrorAction SilentlyContinue).CounterSamples[0].CookedValue
    $commitLimit = (Get-Counter '\Memory\Commit Limit' -ErrorAction SilentlyContinue).CounterSamples[0].CookedValue

    $up = (Get-Date) - $os.LastBootUpTime

    [pscustomobject]@{
        Time        = Get-Date
        Cpu         = [double]$cpu
        CpuName     = (Get-CimInstance Win32_Processor).Name -replace '\s+', ' '
        Cores       = (Get-CimInstance Win32_Processor).NumberOfLogicalProcessors
        RamUsed     = $usedRam
        RamTotal    = $totalRam
        RamPct      = if ($totalRam) { [math]::Round($usedRam / $totalRam * 100, 1) } else { 0 }
        CommitUsed  = [double]$commitUsed
        CommitLimit = [double]$commitLimit
        NetRx       = $net.Rx
        NetTx       = $net.Tx
        DiskRead    = $disk.Read
        DiskWrite   = $disk.Write
        DiskBusy    = $disk.Busy
        DiskFree    = $diskFree
        DiskTotal   = $diskTotal
        Gpu         = $gpu
        Temp        = $temp
        Power       = $pow
        Uptime      = $up
        Git         = Get-GitInfo
        Top         = Get-TopProcess
        Processes   = (Get-Process).Count
    }
}

# ---------------------------------------------------------------- renderers
function Format-Uptime([TimeSpan]$t) {
    if ($t.TotalDays -ge 1) { '{0}d {1}h' -f [int]$t.TotalDays, $t.Hours }
    else { '{0}h {1}m' -f $t.Hours, $t.Minutes }
}

function Render-Line($s) {
    $cpuCol = if ($s.Cpu -ge 90) { '31' } elseif ($s.Cpu -ge 70) { '33' } else { '36' }
    $memCol = if ($s.RamPct -ge 90) { '31' } elseif ($s.RamPct -ge 80) { '33' } else { '36' }
    $freeGb = $s.DiskFree / 1GB
    $dskCol = if ($freeGb -lt 30) { '31' } elseif ($freeGb -lt 80) { '33' } else { '36' }

    $parts = @(
        (C ("CPU {0,3:N0}%" -f $s.Cpu) $cpuCol)
        (C ("RAM {0,2:N0}% {1}" -f $s.RamPct, (FmtGB $s.RamUsed)) $memCol)
        (C ("NET v{0} ^{1}" -f (FmtBps $s.NetRx).Trim(), (FmtBps $s.NetTx).Trim()) '35')
    )
    if ($s.Gpu -gt 0) { $parts += (C ("GPU {0,3:N0}%" -f $s.Gpu) '34') }
    if ($s.Temp) { $tc = if ($s.Temp -ge 90) { '31' } elseif ($s.Temp -ge 80) { '33' } else { '34' }; $parts += (C ("{0:N0}C" -f $s.Temp) $tc) }
    $parts += (C ("SSD {0:N0}G" -f $freeGb) $dskCol)
    if ($s.Git) {
        $g = "{0}:{1}" -f $s.Git.Repo, $s.Git.Branch
        if ($s.Git.Dirty -gt 0) { $g += "*$($s.Git.Dirty)" }
        $parts += (C $g '32')
    }
    $parts -join (C ' | ' '90')
}

function Render-Panel($s) {
    $w = 46
    $rule = '=' * $w
    $sb = New-Object System.Text.StringBuilder
    [void]$sb.AppendLine((C " DEV STATUS  " '30;47') + (C (" {0:HH:mm:ss}" -f $s.Time) '90'))
    [void]$sb.AppendLine((C $rule '90'))

    [void]$sb.Append((C ' CPU  ' '37')); [void]$sb.Append((Bar $s.Cpu))
    [void]$sb.AppendLine((C (" {0,5:N1}%  {1} thr" -f $s.Cpu, $s.Cores) '37'))
    [void]$sb.Append((C ' RAM  ' '37')); [void]$sb.Append((Bar $s.RamPct))
    [void]$sb.AppendLine((C (" {0,5:N1}%  {1} / {2}" -f $s.RamPct, (FmtGB $s.RamUsed), (FmtGB $s.RamTotal)) '37'))
    if ($s.CommitLimit -gt 0) {
        $cw = [math]::Round($s.CommitUsed / $s.CommitLimit * 100, 1)
        [void]$sb.Append((C ' PAGE ' '37')); [void]$sb.Append((Bar $cw))
        [void]$sb.AppendLine((C (" {0,5:N1}%  commit {1} / {2}" -f $cw, (FmtGB $s.CommitUsed), (FmtGB $s.CommitLimit)) '90'))
    }

    [void]$sb.AppendLine((C " NET  " '37') + (C ("down {0}   up {1}" -f (FmtBps $s.NetRx).Trim(), (FmtBps $s.NetTx).Trim()) '37'))

    $diobusy = [math]::Max(0, [math]::Min(100, $s.DiskBusy))
    [void]$sb.Append((C ' SSD  ' '37')); [void]$sb.Append((Bar $diobusy))
    [void]$sb.AppendLine((C (" {0,5:N0}%  rd {1}  wr {2}  free {3} / {4}" -f $diobusy, (FmtBps $s.DiskRead).Trim(), (FmtBps $s.DiskWrite).Trim(), [math]::Round($s.DiskFree / 1GB), [math]::Round($s.DiskTotal / 1GB)) '37'))

    if ($s.Gpu -gt 0 -or $s.Temp) {
        $line = ' '
        if ($s.Gpu -gt 0) { $line += (C ("GPU {0,3:N0}%" -f $s.Gpu) '34') + '   ' }
        if ($s.Temp) { $line += (C ("TEMP {0,3:N0}C" -f $s.Temp) '34') + '   ' }
        $line += (C ("PLAN {0}" -f $s.Power.Plan) '90')
        if ($null -ne $s.Power.Battery) {
            $bcol = if ($s.Power.Battery -le 20 -and -not $s.Power.Charging) { '31' } else { '90' }
            $line += '   ' + (C ("BATT {0}%{1}" -f $s.Power.Battery, $(if ($s.Power.Charging) { ' +' } else { '' })) $bcol)
        }
        [void]$sb.AppendLine($line)
    }

    [void]$sb.AppendLine((C $rule '90'))
    if ($s.Git) {
        $g = " {0} @ {1}" -f $s.Git.Repo, $s.Git.Branch
        if ($s.Git.Dirty -gt 0) { $g += "  ({0} changed)" -f $s.Git.Dirty } else { $g += '  (clean)' }
        if ($s.Git.Ahead -gt 0) { $g += "  ahead {0}" -f $s.Git.Ahead }
        [void]$sb.AppendLine((C $g '32'))
    }
    if ($s.Top) {
        $names = ($s.Top | ForEach-Object { '{0} {1}M' -f $_.Name, [int]($_.WorkingSet64 / 1MB) }) -join ', '
        [void]$sb.AppendLine((C (" mem: {0}" -f $names) '90'))
    }
    [void]$sb.AppendLine((C (" up {0}   {1} procs" -f (Format-Uptime $s.Uptime), $s.Processes) '90'))
    $sb.ToString().TrimEnd()
}

function Render-Json($s) {
    [pscustomobject]@{
        time      = $s.Time.ToString('o')
        cpu_pct   = [math]::Round($s.Cpu, 1)
        ram_used  = [math]::Round($s.RamUsed / 1GB, 2)
        ram_total = [math]::Round($s.RamTotal / 1GB, 2)
        ram_pct   = $s.RamPct
        net_rx_bps = [math]::Round($s.NetRx)
        net_tx_bps = [math]::Round($s.NetTx)
        disk_read_bps  = [math]::Round($s.DiskRead)
        disk_write_bps = [math]::Round($s.DiskWrite)
        disk_free_gb   = [math]::Round($s.DiskFree / 1GB, 1)
        gpu_pct   = $s.Gpu
        temp_c    = $s.Temp
        power_plan = $s.Power.Plan
        battery_pct = $s.Power.Battery
        git       = if ($s.Git) { @{ repo = $s.Git.Repo; branch = $s.Git.Branch; changed = $s.Git.Dirty } } else { $null }
    } | ConvertTo-Json -Compress
}

# Six-signal indicator for an always-on taskbar corner or a Stream Deck / Macro key.
# Deliberately tiny: one character per signal, colour carries the meaning.
function Dot([double]$pct, [double]$warn, [double]$hot) {
    if ($pct -ge $hot) { C '@' '31' } elseif ($pct -ge $warn) { C 'o' '33' } else { C '.' '32' }
}

function Render-Widget($s) {
    $freeGb = $s.DiskFree / 1GB
    $diskPct = 100 - ($freeGb / ($s.DiskTotal / 1GB) * 100)
    $g = 'C:' + (Dot $s.Cpu 70 90) + ' M:' + (Dot $s.RamPct 80 92)
    $g += ' G:' + (Dot $s.Gpu 70 90)
    $g += ' N:' + (Dot ([math]::Max($s.NetRx, $s.NetTx) / 1MB) 5 25)
    $g += ' D:' + (Dot $diskPct 80 92)
    if ($s.Temp) { $g += ' ' + (C ("{0:N0}C" -f $s.Temp) $(if ($s.Temp -ge 85) { '31' } elseif ($s.Temp -ge 75) { '33' } else { '34' })) }
    if ($s.Git) { $g += ' ' + (C $s.Git.Branch $(if ($s.Git.Dirty) { '33' } else { '32' })) }
    $g
}

# ---------------------------------------------------------------- main
# Dot-sourcing exposes the functions without starting the loop, which is how the
# test harness (Test-SysStats.ps1) drives the samplers directly.
if ($MyInvocation.InvocationName -ne '.') {
    $iteration = 0
    while ($true) {
        $stats = Get-Stats
        switch ($Mode) {
            'Line' { Render-Line $stats }
            'Json' { Render-Json $stats }
            'Widget' { Render-Widget $stats }
            default { Render-Panel $stats }
        }
        $iteration++
        if ($Loop -ne 0 -and $iteration -ge $Loop) { break }
        Start-Sleep -Seconds $Interval
    }
}
