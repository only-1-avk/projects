# Setup runbook — HP Victus 15-fb0xxx as a developer laptop

Inventory taken on this machine, not assumed:

| Item | Actual value |
|---|---|
| Model | HP Victus by HP Gaming Laptop **15-fb0xxx** |
| OS | Windows 11 **Home**, Insider build **26300** (Home = no Hyper-V full, no Group Policy, no BitLocker-managed) |
| Ownership | Personal — `WORKGROUP`, not domain-joined. No org policy applies. |
| CPU | Ryzen 5 5600H, 6C/12T |
| RAM | **7.34 GB usable**, one 8 GB DDR4-3200 stick, second slot empty |
| GPU | RX 6500M **4 GB** + Radeon iGPU |
| Storage | 475 GB total, **259.7 GB free** on C: |
| Display | Single internal BOE panel |
| Power | Balanced |
| Shell | PowerShell 5.1 (no `pwsh` 7 installed) |
| Execution policy | LocalMachine **RemoteSigned** (this is what blocks npm below) |
| Defender | On, real-time on, signatures current |
| Existing dev tools | git 2.56.1, node 24.15.0, npm 11.12.1, python 3.14.10, VS Code, Docker Desktop, WSL2 + Ubuntu |

Two findings worth acting on before anything else:

1. **npm is broken from PowerShell.** `C:\STACK\os-tools\Node Js\npm.ps1` carries a `Zone.Identifier`
   (downloaded-file) stream, and RemoteSigned refuses unsigned downloaded scripts. `npm.cmd` works, so
   use `cmd /c npm ...` or fix the mark (see §2).
2. **Windows 11 Home + Insider build 26300.** Insider builds can change the taskbar without notice, which
   matters for the dock choice, and Home lacks BitLocker management.

---

## 1. Dock and live status display

Two separate things, often confused:

- A **dock** replaces or floats above the taskbar — an app launcher. This is the "iOS-like" part.
- A **taskbar widget** shows live numbers (CPU/RAM/net) in the tray. This is the "monitor" part.

Do both, but they are different tools.

### 1a. The status widget — already built, zero install

`devkit/status/Get-SysStats.ps1` covers CPU, RAM, network rx/tx, disk free, GPU, temperature, power plan,
battery and git branch with no dependency and no admin rights. Put it in a Windows Terminal pane split next
to your shell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File devkit\status\Get-SysStats.ps1 -Loop 0 -Interval 2
```

`-Mode Line` gives one compact line if you later wire it into a tray tool. The `Widget` mode is a
traffic-light style single token for the same purpose. 36/36 checks pass (`Test-SysStats.ps1`).

**Why not just install a tray monitor?** Grafana-agents and Rainmeter-style setups look better but add a
process, and on a 7.3 GB machine every resident process is RAM your compiler wants. The script costs ~0.1 s
per sample only while its pane is visible.

If you do want a real tray widget, the best-maintained free option is **TrafficMonitor** (open source,
GitHub, GPL): CPU/RAM/net in the taskbar, ~10 MB RSS, and it can read the `-Mode Line` output as a custom
label. Trade-off: unsigned binary from GitHub releases, and a taskbar-redraw hook that has broken on past
Windows builds. Verify the release signature before running it; it is not a package-manager install.

### 1b. The dock

| Option | Feel | Cost | Verdict for this machine |
|---|---|---|---|
| **Windows 11 native taskbar, centred, small icons** | Closest to a clean dock, zero risk | 0 | **Start here.** Settings → Personalisation → Taskbar → Taskbar behaviours → alignment Centred. Right-click taskbar → uncheck Search/Widgets/Chat to reduce clutter. |
| **RoundedTB** / **TaskbarXI** | Genuinely iOS-like floating rounded dock | Small, open source | Good fit if you want the *look*. Can lag or misplace after Insider updates; recover by closing the process. |
| **Nile Soft "MyDockFinder"** | Near-exact macOS Dock clone | Paid (~$4) | Skip — paid, and it replaces Explorer shell behaviour. |
| **RocketDock / Stardock ObjectDock** | Classic dock | Free / paid | Old, unmaintained against Win11; skip. |

Recommendation: **native centred taskbar now**, add **RoundedTB** only if the flat bar bothers you.
A shell-replacing dock is the single most likely thing to break your taskbar after an Insider update, and
you are on build 26300 — updates will come.

Pin, don't launch from Start: Windows Terminal, VS Code, your repo folder, Ollama, Windows Settings.

---

## 2. Developer essentials tailored to what's already installed

You already have git, node 24, npm 11, python 3.14, VS Code, Docker and WSL2+Ubuntu. **Do not install a
generic bundle.** The gaps are process, not apps.

### Fix first (5 minutes, user-level)

**npm from PowerShell.** Either strip the download mark (safest — it restores normal behaviour instead of
loosening policy):

```powershell
Unblock-File 'C:\STACK\os-tools\Node Js\npm.ps1'
```

…or just call `npm.cmd`. **Do not** set `Set-ExecutionPolicy Unrestricted` — that lowers the machine-wide
default to run any script, and RemoteSigned is a sane setting to keep.

**vim/editor hygiene:** VS Code is present; confirm `code .` works from a repo, and set
`"files.eol": "\n"` so line endings don't flip between Windows and WSL.

### Add (all user-level, all free)

| Need | Tool | Why this one |
|---|---|---|
| Shell upgrade | **PowerShell 7** (`winget install Microsoft.PowerShell`) | Parallel pipelines, better errors, `&&` works. Side-by-side with 5.1, reversible. |
| Terminal | Windows Terminal (already present) | Set PowerShell 7 as default profile; the existing `Alt+Shift+D` split is a good default. |
| Node versions | **fnm** or **nvm-windows** | Node 24 is fine as default; you need switching when a repo pins 20 or 22. `fnm` is faster and user-level. |
| Python envs | **uv** | Replaces pip/venv/pyenv; 10-100× faster installs. Python 3.14 is very new — some wheels lag, so `uv` makes pinning 3.12 in a project trivial. |
| Git identity | already set (`only-1-avk`) | Verified: name, email and `init.defaultBranch=main`. Nothing to do. |
| Commit signing | SSH signing | `git config --global gpg.format ssh` + `user.signingkey`. Free, no GPG agent. |
| Secrets | **Bitwarden** (free tier) | Password manager + passkeys. Never keep tokens in `.env` committed. |
| Security | Defender is on — leave it | Add nothing that "optimises" or disables it. |
| Focus | Windows Focus Assist + a timer | Settings → System → Focus. No app needed. |

### Containers / WSL — judgement call

- **WSL2 + Ubuntu: keep it.** It is the lowest-friction way to run Linux toolchains, and it's already set up.
  Keep repos on the Linux filesystem (`~/code`), not `/mnt/c` — cross-filesystem I/O is several times slower.
- **Docker Desktop: you do not have the RAM for it.** 7.34 GB total, and Docker Desktop's Linux VM wants
  2-4 GB by itself. Start it only for a specific container task, stop it after. Prefer `docker` inside your
  existing WSL2 Ubuntu (no separate VM) if you need containers regularly. It is currently not running, which
  is the right default.

### Project organisation

```
C:\STACK\dev\projects\        # active repos (already your layout - keep it)
C:\STACK\dev\sandbox\         # throwaway experiments, safe to delete
C:\STACK\dev\archive\         # finished, still cloned
```
Rule: one repo = one folder = one `.git`. Never a repo inside a repo. Put a `README.md` in every repo with
the run command at the top; future-you will not remember.

### Backups and versioning

- **Git is not a backup.** Push to a remote (GitHub/GitLab free tier).
- **File history:** Settings → System → Storage → Advanced → File History, to any external drive.
- **OneDrive/cloud for docs only** — do not sync code folders (`.git` conflicts, and it fights `node_modules`).

### Maintenance routine

Copy `devkit/maintenance/Invoke-DevCheck.ps1` into your week — it is read-only and takes seconds.

**Daily (30 s):** status pane glance — RAM above 85%? Restart the editor, not the machine.
**Weekly (5 min):** `Invoke-DevCheck.ps1`, `git status` on active repos, `npm outdated`, empty Recycle Bin.
**Monthly (20 min):** Windows Update, check GPU driver via HP Support Assistant (not AMD's generic
installer — see §4), `docker system prune` if you used Docker, verify one restore from backup.
**Do not** run "PC cleaner"/"optimiser"/registry-cleaner tools. None of them help a modern Windows install.

---

## 3. Local AI — what actually fits

Full measured detail in `devkit/ai/models.md`. Summary:

**Recommended: `qwen2.5-coder:3b` via Ollama.** Apache-2.0, free, offline. It is the largest coding model
that fits the 4 GB of VRAM with usable context; anything 7B+ spills to CPU on this 8 GB machine and becomes
several times slower.

**Already installed and working:** `qwen2.5:0.5b` (too weak for code) and `qwen2.5:1.5b`
(**~76 tok/s, fully on GPU** — good for quick explanations and small scripts).

**Status:** the `qwen2.5-coder:3b` download did not complete — the pull process died and left only
zero-length partial blobs, so nothing of it is resumable. Re-run when you want it:

```powershell
ollama pull qwen2.5-coder:3b
```

Budget ~1.9 GB of the 259 GB free. GPU support here is **Vulkan**, not official ROCm (the RX 6500M is not on
AMD's Windows ROCm list), so it works today but a driver or Ollama update could drop it back to CPU.

**Reality check:** a 3B coder model is a fast autocomplete and rubber duck. It will not replace a cloud
model for architecture or hard debugging. Keep it for offline work and privacy-sensitive code.

**Local ≠ cloud:** Ollama cloud models leave the machine and have account limits. Keep `OLLAMA_NO_CLOUD=1`
(not currently set at user level — set it in your profile if you want guaranteed local-only inference).
The Claude/Gemini/Copilot/DeepSeek apps on this machine are all cloud services.

---

## 4. Things people usually miss

1. **Recovery — the highest-value item here.** Windows 11 **Home** cannot be managed with BitLocker
   policies, and **Device Encryption** (if the drive is encrypted) escrows a recovery key to your Microsoft
   account. I could **not** verify encryption state: `manage-bde -status` and the encryption WMI provider
   both require elevation, which this session does not have. Check it yourself in an admin terminal with
   `manage-bde -status C:`. If `Protection On`, go to `account.microsoft.com/devices/recoverykey` and save
   the key off this laptop. Without it, a hardware failure means permanent data loss.
2. **Restore point.** Enable System Protection on C: and create one point before any driver update.
   Reversible and free.
3. **Insider build 26300.** You are on a pre-release channel. This is the single biggest stability risk for
   a work laptop: taskbar, WSL and GPU driver behaviour can change between builds. If reliability matters,
   move to the stable channel (Settings → Windows Update → Insider Programme). That is your call, and I
   have not changed it.
4. **Updates are stale — 124 days.** Latest installed hotfix is KB5101699, dated **12 Aug 2026**; today is
   13 Dec 2026. My own health check flags this as its only warning. Run Windows Update when you have a spare
   20 minutes and a charged battery, and create a restore point first (§4.2).
5. **Thermals and power.** Balanced is correct for battery life. For a compile-heavy session, plug in and
   use the OEM "Performance" mode via **HP's own utility**, not a third-party overclock tool. The 5600H in a
   slim Victus chassis throttles under sustained load regardless.
6. **SSD headroom.** 259.7 GB free of 475 GB (~55%) is healthy. Keep above ~15% free; SSDs slow down and
   wear faster when full.
7. **Drivers from HP, not AMD.** The RX 6500M in a Victus is an OEM-tuned part. AMD's generic Adrenalin
   installer can break Victus display switching and the iGPU/dGPU handoff. Use HP Support Assistant or the
   HP support page for this exact model. Cautious policy: install WHQL/HP releases, not optional betas, and
   create a restore point first.
8. **Battery health — measured.** Design capacity 46,893 mWh, full-charge capacity also 46,893 mWh, so the
   battery reports **no wear** (100% of design), with only **18 charge cycles**. That is a very lightly used
   battery, confirmed from the `powercfg /batteryreport` output rather than guessed. Recheck in a year.
9. **The real upgrade is RAM, not GPU.** One 8 GB stick, second slot empty, 32 GB supported. A second 8 GB
   stick makes it dual-channel and ends most swapping — this will change your day-to-day more than any
   software on this list. It is a hardware purchase; check the Victus 15-fb0xxx manual for the module spec
   before buying. **8 GB is the actual bottleneck for both your IDE and every local model.**
10. **Ergonomics.** Single 15" panel, so: external monitor over USB-C/HDMI if possible, laptop on a stand at
    eye level, external keyboard. Also enable Night Light and take the 20-20-20 breaks — this is a gaming
    laptop that will run hot on your lap.
11. **Privacy.** Windows 11 Home sends diagnostic data by default: Settings → Privacy → Diagnostics →
    "Required only". Turn off ad ID and tailored experiences. No registry surgery needed.

---

## 5. Rollback

| Change | Undo |
|---|---|
| `Unblock-File` on npm.ps1 | Nothing to undo; re-download restores the mark if needed. |
| Dock/taskbar changes | Settings → Personalisation → Taskbar → alignment Left. |
| PowerShell 7 / fnm / uv | `winget uninstall <id>` — no system state left behind. |
| Ollama models | `ollama rm <name>`. Blobs live in `%USERPROFILE%\.ollama\models`. |
| This `devkit/` folder | Delete it. Nothing outside the folder was modified. |
| Restore point | System Restore → choose the point. |

**Nothing in this runbook was applied automatically.** No registry, Defender, Windows Update, firmware,
partition or admin-level change was made. The only network activity was model downloads.
