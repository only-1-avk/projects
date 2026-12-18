# Start-LocalModel.ps1 - user-level local LLM helper (no admin, no system changes).
# Starts an Ollama server on a private port if none is running there, then optionally benchmarks a model.
#   powershell -NoProfile -ExecutionPolicy Bypass -File devkit\ai\Start-LocalModel.ps1 -Model qwen2.5-coder:3b -Benchmark
#   ... -Stop   stops only the server this script started.
param(
    [string]$Model = '',
    [int]$Port = 11599,
    [switch]$Benchmark,
    [switch]$Stop,
    [switch]$Help
)
$ErrorActionPreference = 'Stop'

if ($Help) {
    @'
Start-LocalModel.ps1 - user-level local LLM helper. No admin, no system changes.

  -Model <name>   Model to run. Default: qwen2.5-coder:3b if installed, else best installed model.
  -Port <n>       Private port for the devkit server. Default 11599.
  -Benchmark      Run a 200-token coding prompt and report tok/s and GPU residency.
  -Stop           Stop only the server this script started.
  -Help           Show this text.

Examples:
  ... -File devkit\ai\Start-LocalModel.ps1 -Help
  ... -File devkit\ai\Start-LocalModel.ps1 -Model qwen2.5:1.5b -Benchmark
  ... -File devkit\ai\Start-LocalModel.ps1 -Stop
'@ | Write-Host
    return
}

$ollama = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
if (-not (Test-Path $ollama)) { throw "Ollama not found at $ollama. Install it from https://ollama.com/download (user install)." }
$base = "http://127.0.0.1:$Port"
$pidFile = Join-Path $env:LOCALAPPDATA 'devkit-ollama.pid'

function Test-Server { try { [void](Invoke-RestMethod "$base/api/version" -TimeoutSec 2); $true } catch { $false } }

if ($Stop) {
    $target = $null
    if (Test-Path $pidFile) {
        $target = [int](Get-Content $pidFile)
    } else {
        # No pidfile (e.g. started by an earlier session): resolve only the process listening on OUR port.
        $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($conn) { $target = $conn.OwningProcess }
    }
    if ($target) {
        $proc = Get-Process -Id $target -ErrorAction SilentlyContinue
        if ($proc -and $proc.ProcessName -like 'ollama*') {
            Stop-Process -Id $target -ErrorAction SilentlyContinue
            Write-Host "Stopped devkit Ollama server on port $Port (pid $target)."
        } else {
            Write-Host "Port $Port is held by pid $target ($($proc.ProcessName)), not an ollama process. Leaving it alone."
        }
        Remove-Item $pidFile -ErrorAction SilentlyContinue
    } else { Write-Host "No devkit server running on port $Port. Nothing to stop." }
    return
}

if (-not (Test-Server)) {
    $env:OLLAMA_HOST = "127.0.0.1:$Port"
    $p = Start-Process -FilePath $ollama -ArgumentList 'serve' -WindowStyle Hidden -PassThru
    Set-Content $pidFile $p.Id
    for ($i = 0; $i -lt 30 -and -not (Test-Server); $i++) { Start-Sleep -Milliseconds 500 }
    if (-not (Test-Server)) { throw 'Server did not start within 15 s.' }
    Write-Host "Started Ollama on $base (pid $($p.Id))."
} else { Write-Host "Server already running on $base." }

$env:OLLAMA_HOST = "127.0.0.1:$Port"
$have = @((Invoke-RestMethod "$base/api/tags").models.name)

# Pick a sensible default instead of failing on an uninstalled model.
if (-not $Model) {
    $pref = @('qwen2.5-coder:3b', 'qwen2.5:1.5b', 'qwen2.5:0.5b')
    $Model = $pref | Where-Object { $have -contains $_ } | Select-Object -First 1
    if (-not $Model -and $have.Count -gt 0) { $Model = $have[0] }
    if (-not $Model) { Write-Host 'No local models installed. Pull one:  ollama pull qwen2.5:1.5b'; return }
    Write-Host "Using installed model: $Model"
}

if ($have -notcontains $Model) {
    Write-Host "Model $Model not present. Installed: $($have -join ', ')"
    Write-Host "Pull it with:  ollama pull $Model  (downloads into your user profile)."
    return
}

if ($Benchmark) {
    $body = @{ model = $Model; prompt = 'Write a PowerShell function that lists files older than 30 days.'
               stream = $false; options = @{ num_predict = 200; num_ctx = 4096 } } | ConvertTo-Json
    $r = Invoke-RestMethod "$base/api/generate" -Method Post -Body $body -ContentType 'application/json' -TimeoutSec 300
    $tps = [math]::Round($r.eval_count / ($r.eval_duration / 1e9), 1)
    $ps = (Invoke-RestMethod "$base/api/ps").models | Where-Object name -eq $Model | Select-Object -First 1
    $vram = if ($ps) { [math]::Round($ps.size_vram / 1GB, 2) } else { 'n/a' }
    $total = if ($ps) { [math]::Round($ps.size / 1GB, 2) } else { 'n/a' }
    Write-Host "$Model : $tps tok/s  | model in GPU memory: $vram GB of $total GB"
}
