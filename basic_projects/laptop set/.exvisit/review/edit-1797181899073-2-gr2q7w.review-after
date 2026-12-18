# Local AI for this machine (measured, not guessed)

## Hardware that matters
| Resource | This laptop | Implication |
|---|---|---|
| GPU | AMD Radeon RX 6500M, **4 GB** dedicated VRAM | Models up to about 3B at Q4 run fully on the GPU. 7B+ spills to CPU and gets slow. |
| CPU | Ryzen 5 5600H, 6 cores / 12 threads | Fine for CPU fallback on small models. |
| RAM | **8 GB** DDR4, single stick, one slot empty | Tight. Model loading and an IDE compete for it. |
| Storage | 259 GB free on C: | Enough for a few models. Each model costs 0.4 to 4 GB. |

GPU path: Ollama's documented AMD support on Windows lists RX 7000 and PRO W7000 cards only, so the
RX 6500M is not on the official ROCm list. Ollama fell back to **Vulkan**, which the RX 6500M accepted
(log: `library=Vulkan ... name="AMD Radeon(TM) RX 6500M" total="4.0 GiB"`). Models were loaded on the GPU
(`size_vram` equals `size`). Treat this as working but unofficial: it can break after a driver or
Ollama update.

## Measured on this laptop (Ollama, Vulkan, 4096 context, 200-token coding prompt)
| Model | Size on disk | In GPU memory | Generation speed | Verdict |
|---|---|---|---|---|
| qwen2.5:0.5b | 0.37 GB | 0.43 GB | ~95 tok/s (short run) | Too weak for real code. Test only. |
| qwen2.5:1.5b | 0.92 GB | 1.09 GB | **~76 tok/s** | Installed. Fast; good for simple scripts and explanations. |
| qwen2.5-coder:3b | 1.9 GB | not benchmarked | not benchmarked | **Recommended** but **not downloaded** — the pull died and left zero-length partial blobs. Re-run `ollama pull qwen2.5-coder:3b`. |

## Current state
Only `qwen2.5:0.5b` and `qwen2.5:1.5b` are present. The 3B was never completed, so there is no
3B benchmark for this machine — treat the recommendation as sizing-based, not measured.

## Recommendation
**Primary: `qwen2.5-coder:3b`** (Apache-2.0, free, runs locally through Ollama). It is the largest coding
model that fits the 4 GB of VRAM with room for context. Bigger models (7B and up) would need CPU
offload on this 8 GB machine, which makes them several times slower and would swap the system.

**Fallback for speed: `qwen2.5:1.5b`** (general chat and quick questions).

**Do not run:** anything 7B or larger, or any model that needs more than about 3 GB of RAM, until you add
RAM (see below).

## Free vs cloud
- Ollama, LM Studio and these models are free and run offline once downloaded.
- Ollama also offers "cloud" models (`OLLAMA_NO_CLOUD=false` in this install). Those leave the machine
  and have account limits. Keep `OLLAMA_NO_CLOUD=1` if you want strictly local inference.
- Claude, Gemini, Copilot and DeepSeek apps already installed are cloud services: they are not local.

## Storage and maintenance
- Models live in `%USERPROFILE%\.ollama\models`. Remove a model with `ollama rm <name>`.
- Installed during this setup and **kept**: `qwen2.5:0.5b`, `qwen2.5:1.5b`. Zero-length partial blobs from the
  failed 3B pull can be cleared with `ollama prune` (or left; they occupy no space).

## The upgrade that matters most
RAM, not GPU, is the bottleneck. The laptop has 2 slots, one filled with an 8 GB DDR4-3200 stick, and
supports up to 32 GB. Adding a second matching 8 GB stick (or a 16 GB stick) makes the machine
dual-channel, which speeds up CPU and iGPU memory traffic and removes most swapping. This is a hardware
purchase; check your model's manual for the supported module type before buying.
