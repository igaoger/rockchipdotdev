---
title: "RKLLama: An Ollama-Style LLM Server on the Rockchip NPU"
slug: rkllama-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-24"
readMinutes: 6
chips:
  - RK3588
  - RK3576
excerpt: "RKLLama is a community server and client that runs large language models on the Rockchip NPU of RK3588(S) and RK3576 boards, with Ollama- and OpenAI-compatible APIs — what it does, what it needs, and where its limits are."
seoTitle: "RKLLama Guide: LLM Server on RK3588 and RK3576 NPU"
seoDescription: "What RKLLama does, which Rockchip chips it supports (RK3588, RK3588S, RK3576), how its Ollama/OpenAI-compatible APIs and .rkllm models work, and the GPL-3.0 and experimental-feature caveats before shipping."
tags:
  - RK3588
  - RK3576
  - Guide
  - LLM
  - Edge AI
---

*Short answer: RKLLama is a community open-source server and client that runs large language models on the Rockchip NPU — not the CPU — on [RK3588](/chips/rk3588/), RK3588S and [RK3576](/chips/rk3576/) boards. It exposes Ollama-compatible and partially OpenAI-compatible HTTP APIs, so existing local-LLM tooling can point at a Rockchip board almost unchanged. It is a community project (version 0.0.77 at the time of writing), not an official SDK, and that distinction matters before you build a product on it.*

> **About this page:** RKLLama is an independent community project by NotPunchnox and contributors, introduced here because customers ask about running LLMs on Rockchip silicon. We did not write it and this site is not affiliated with Rockchip. Facts below are from the project repository as checked on 2026-12-24; the repository publishes no tokens-per-second figures, so none are quoted here.

## Contents

- [What RKLLama does](#what-rkllama-does)
- [Supported chips and tested hardware](#supported-chips-and-tested-hardware)
- [How it works](#how-it-works)
- [Installing and running it](#installing-and-running-it)
- [Limits to know before shipping](#limits-to-know-before-shipping)
- [FAQ](#faq)
- [Sources](#sources)

## What RKLLama does

Tools like Ollama and llama.cpp run models on CPU or GPU. RKLLama instead drives the Rockchip NPU through the vendor runtime — rkllm-runtime V1.3.1 and rknn-runtime V2.5.0 in the current release — and wraps it in a familiar server shape:

- **Ollama-compatible API:** `/api/chat`, `/api/generate`, `/api/ps`, `/api/tags`, `/api/embed`, `/api/version` and `/api/pull`, so clients written for Ollama work against the board.
- **Partial OpenAI-compatible API:** `/v1/chat/completions`, `/v1/completions`, `/v1/embeddings`, plus image generation and audio speech/transcription endpoints. The project itself labels this compatibility "partial" — test your exact client calls.
- **Tool/function calling** across several LLM chat formats, streaming and non-streaming responses, and message history.
- **Multimodal models:** vision-language models run as a `.rknn` vision encoder paired with a `.rkllm` language model, accepting multiple images per request.
- **More than chat:** image generation, text-to-speech and speech-to-text models run through the RKNN side, exposed via the same API surface.
- **Model management:** multiple models can stay resident in memory, with dynamic load/unload (idle models unload after 30 minutes by default), prompt caching per session, simplified model names, and pulling models directly from Hugging Face.

For a product team, the value is the API shape: a prototype built against a desktop Ollama instance can be repointed at an RK3588 or RK3576 board to evaluate on-device inference without rewriting the application layer. Our [RKNN-LLM guide](/blog/rknn-llm-guide/) covers the underlying vendor runtime this builds on.

## Supported chips and tested hardware

| Item | Detail |
| --- | --- |
| Supported SoCs | RK3588, RK3588S, RK3576 (the only platforms the project declares) |
| Not declared | RK3566, RK3568, RV1126B and other Rockchip parts — do not assume support |
| Tested boards | RK3588S and RK3576 boards with 16 GB RAM, per the repository's tested-hardware list |
| Tested OS | Ubuntu 24.04 arm64; Armbian (Linux 6.1 vendor kernel) |
| Runtime | rkllm-runtime V1.3.1, rknn-runtime V2.5.0 |
| Model format | `.rkllm` (plus `.rknn` vision encoder for multimodal models) |
| License | GPL-3.0 for RKLLama itself; models and vendor runtimes carry their own terms |

Note the tested configuration: 16 GB boards. Small-memory variants are not in the tested list, and model size plus KV cache must fit alongside your application — treat memory sizing as a bring-up measurement, not an assumption.

## How it works

The server loads `.rkllm` models from a models directory, sets NPU frequency at startup, and serves the HTTP APIs; the client lists, pulls and runs models by simplified names such as `qwen2.5:3b`. Pulling fetches a model file from Hugging Face; manual installs place the `.rkllm` file in `models/<name>/` with a Modelfile describing the source, system prompt and sampling parameters. First-time setup needs internet access to fetch the tokenizer and chat template, after which they are cached locally — plan factory provisioning accordingly if your product ships offline.

Multimodal and auxiliary models add a conversion step: the `.rknn` parts (vision encoder, image generation, TTS/STT) must be converted with rknn-toolkit 2.3.2 or 2.5.0 for the target platform, and the Modelfile fields (image dimensions, token counts) must match the conversion parameters. Our [RKNN-Toolkit2 guide](/blog/rknn-toolkit2-guide/) explains that conversion flow.

## Installing and running it

Standard install (Python 3.9–3.12, a virtual environment is recommended):

```
git clone https://github.com/notpunchnox/rkllama
cd rkllama
python -m pip install .
rkllama_server --models <models_dir>
rkllama_client run <model_name>
```

A Docker image is also published (`ghcr.io/notpunchnox/rkllama:main`); it runs `--privileged` to reach the NPU device and maps port 8080. That privilege level is fine for evaluation and worth a hard look before production deployment.

## Limits to know before shipping

- **License first:** RKLLama is GPL-3.0. Integrating it into a commercial product triggers copyleft obligations that need legal review; that is separate from the vendor runtime terms and from each model's own license, which the project repeatedly flags to check.
- **GGUF models do not just work.** The mainline path runs `.rkllm` models. Running GGUF on the NPU goes through a third-party llama.cpp fork and is labelled experimental by the project, with bugs expected; a GGUF-to-RKLLM converter is listed as upcoming, not released.
- **Partial API compatibility** means some OpenAI/Ollama client features will differ; audio translation currently targets English only.
- **Concurrency is bounded:** multiple models can be resident, streaming requests can run in parallel, but non-streaming requests queue FIFO, and everything is constrained by RAM. No throughput figures are published — benchmark your model, context length and thermal envelope on your board.
- **Community pace:** version 0.0.x, one maintainer plus contributors. Pin a version, vendor what you depend on, and budget for tracking runtime updates yourself.

None of that makes RKLLama a bad choice — for evaluating LLM features on RK3588/RK3576 hardware it is currently the fastest path from "desktop prototype" to "running on the NPU". It does mean the production decision is a licensing and maintenance decision, not just a technical one.

Evaluating an LLM feature on RK3588 or RK3576? [Send us the project brief](/services/#brief) — model and context target, latency expectations, memory budget, offline requirements — and our Shenzhen FAE desk will help scope the hardware and software path.

## FAQ

**Which chips does RKLLama support?**
RK3588, RK3588S and RK3576, per the project documentation. Other Rockchip parts are not declared; the underlying RKLLM runtime's own support list is a separate question covered in our [RKNN-LLM guide](/blog/rknn-llm-guide/).

**Can I use my existing GGUF models?**
Not on the mainline path — models must be in `.rkllm` format. GGUF-on-NPU support exists via a third-party fork and is explicitly experimental.

**Is it free for commercial products?**
The code is GPL-3.0, so commercial integration needs a copyleft compliance review. Model weights and the vendor runtimes have their own licenses on top of that.

**How fast is it?**
The project publishes no tokens-per-second numbers, and speed depends on model, quantization, context length, memory and thermals. Measure on your target board before committing to a user-facing latency claim.

## Sources

- Project repository and README (author NotPunchnox, GPL-3.0), checked 2026-12-24: [github.com/notpunchnox/rkllama](https://github.com/notpunchnox/rkllama)
- Underlying vendor runtime: see our [RKNN-LLM guide](/blog/rknn-llm-guide/) and [RKNN-Toolkit2 guide](/blog/rknn-toolkit2-guide/).
