# devkit — user-level developer workstation toolkit (HP Victus, Win 11)

Everything here runs as your normal user. Nothing touches the registry, Defender, Windows Update,
firmware, partitions, or installs anything system-wide.

| Path | What it is |
|---|---|
| `status/Get-SysStats.ps1` | Live CPU / RAM / network / disk / GPU / temp readout. Modes: `Panel`, `Line`, `Json`, `Widget`. |
| `status/Test-SysStats.ps1` | Verification harness for the above. Run after any edit. |
| `maintenance/Invoke-DevCheck.ps1` | Read-only health check (disk, RAM, Defender, updates, Git, Ollama, battery). Makes no changes. |
| `ai/Start-LocalModel.ps1` | Starts a user-level Ollama server on a private port, auto-picks an installed model, benchmarks it. `-Help` for usage. |
| `ai/models.md` | Model recommendation for this exact GPU and RAM, with measured speeds. |
| `docs/SETUP.md` | Runbook: dock/taskbar, dev tools, local AI, backups, missed items, rollback. |

Hardware it was written against: HP Victus 15-fb0xxx, Win 11 Home Insider 26300, Ryzen 5 5600H,
7.34 GB RAM (one stick, slot free), RX 6500M 4 GB, 259 GB free, not domain-joined.

## Quick start

```powershell
# Panel dashboard (Ctrl+C to stop)
powershell -NoProfile -ExecutionPolicy Bypass -File devkit\status\Get-SysStats.ps1 -Loop 0

# One line for a terminal footer or a widget
powershell -NoProfile -ExecutionPolicy Bypass -File devkit\status\Get-SysStats.ps1 -Mode Line -NoColor

# Verify the status tool (34 checks, ~80 s)
powershell -NoProfile -ExecutionPolicy Bypass -File devkit\status\Test-SysStats.ps1

# Read-only health check (no changes made)
powershell -NoProfile -ExecutionPolicy Bypass -File devkit\maintenance\Invoke-DevCheck.ps1

# Local AI: auto-picks an installed model, reports tok/s and GPU residency
powershell -NoProfile -ExecutionPolicy Bypass -File devkit\ai\Start-LocalModel.ps1 -Benchmark
```

Run the `-Loop 0` panel in Windows Terminal in a split pane (`Alt+Shift+D` is already bound to split
in your settings) while you code. It takes about 0.1 s per sample and no admin rights.
