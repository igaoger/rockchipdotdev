---
title: "RKNN-LLM: Running Large Language Models on the RK3588 and RK3576 NPU"
slug: rknn-llm-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-21"
readMinutes: 7
chips:
  - RK3588
  - RK3576
excerpt: "RKNN-LLM is the official toolkit and runtime for deploying LLMs and vision-language models on Rockchip NPUs: conversion, quantization, memory planning and a C/C++ runtime for RK3588 and RK3576 class hardware."
seoTitle: "RKNN-LLM Guide: On-Device LLM Deployment on RK3588 & RK3576"
seoDescription: "How RKNN-LLM converts, quantizes and runs LLMs and vision-language models on Rockchip NPUs, which chips it targets, and the memory planning that decides whether a model fits your product."
tags:
  - RK3588
  - RK3576
  - Guide
  - Edge AI
  - LLM
---

*Short answer: RKNN-LLM is Rockchip's official toolkit and runtime for large language models on the NPU. It converts and quantizes LLM and vision-language models, and provides a C/C++ runtime that executes them on [RK3588](/chips/rk3588/) and [RK3576](/chips/rk3576/) class hardware. Whether a given model fits your product is decided less by TOPS than by memory: quantized weights plus the KV cache must live inside the board's LPDDR budget alongside everything else.*

> **About this page:** a project introduction based on the public repository, with credit to the original project and author. This site is not affiliated with Rockchip, and the toolkit is not our work — we integrate it into customer products.

## Contents

- [What the project does](#what-the-project-does)
- [Supported chips](#supported-chips)
- [Memory planning decides feasibility](#memory-planning-decides-feasibility)
- [Where it fits in a product](#where-it-fits-in-a-product)
- [FAQ](#faq)
- [Sources](#sources)

## What the project does

Classic NPU tooling such as [RKNN-Toolkit2](/blog/rknn-toolkit2-guide/) targets vision-style graphs: fixed shapes, one forward pass per input. Language models break those assumptions — autoregressive decoding, a growing KV cache, and weights far larger than a detection model. RKNN-LLM is the separate stack built for that shape of workload:

- **Conversion and quantization** of mainstream LLM and vision-language model families into the NPU runtime format, with weight quantization that trades a small amount of quality for a large reduction in memory footprint.
- **A C/C++ runtime** for board-side inference, designed to be embedded in a product application rather than run as a research demo.
- **Vision-language support**, pairing an image encoder with the language model so camera products can answer questions about what they see, locally.

## Supported chips

| Item | Detail |
| --- | --- |
| Project | RKNN-LLM (airockchip/rknn-llm) |
| Author | airockchip (Rockchip's official AI organisation on GitHub) |
| Applicable chips | RK3588, RK3576, RK3562 series; RV1126B (check the repository for the current per-model support matrix) |
| Model types | LLMs and vision-language models |
| Runtime | C/C++ |
| License | Vendor SDK license — check the LICENSE file in the repository for commercial use |

Note the absence of the RK3566: its smaller NPU and memory subsystem are aimed at vision workloads, and on-device LLM features should be scoped on RK3576 or RK3588 class hardware — or on an RK3588 paired with a dedicated accelerator for larger models.

## Memory planning decides feasibility

Three numbers decide whether an LLM feature ships:

1. **Quantized weight size.** Quantization level sets the floor: the same model can differ by a factor of two or more in footprint between precision options, with a corresponding quality trade-off to validate on your own prompts.
2. **KV cache at your context length.** The cache grows with context and batch; a product that must hold a long conversation or a long document needs materially more RAM than a short-command assistant.
3. **Everything else on the board.** Camera pipelines, display buffers, the operating system and your application share the same LPDDR. On an 8 GB RK3588 design the LLM budget is what remains after those, not the headline capacity.

This is why memory configuration is a board-level decision made at schematic stage: if local LLM inference is on the roadmap, populate the larger LPDDR option now rather than discovering the constraint after layout.

## Where it fits in a product

The realistic product patterns today are bounded, offline language features: natural-language device control, local document or log summarisation, vision-language inspection prompts on an edge AI box, and privacy-sensitive assistants that cannot send data to a cloud API. Open-ended chat at cloud-model quality is not what this class of hardware delivers, and the specification should say so. For classic vision models, stay with [RKNN-Toolkit2](/blog/rknn-toolkit2-guide/) and the [RKNN Model Zoo](/blog/rknn-model-zoo-guide/) examples; reach for RKNN-LLM when the workload is genuinely a language model.

Scoping an on-device LLM feature? [Send us the project brief](/services/#brief) — model size, context length, target chip and memory configuration — and our Shenzhen FAE desk will check feasibility before you commit the board design.

## FAQ

**Can RKNN-LLM run on the RK3566?**
It is not in the supported list; the RK3566 NPU targets vision workloads. Scope LLM features on RK3576 or RK3588 class hardware.

**Is RKNN-LLM open source?**
It is published by Rockchip's official AI organisation under a vendor SDK license. Check the LICENSE file in the repository before commercial use.

**How large a model can an RK3588 product run?**
That depends on quantization, context length and populated RAM rather than a single headline number — the memory planning above is the calculation to run, validated on the target board.

## Sources

- Project repository: [airockchip/rknn-llm](https://github.com/airockchip/rknn-llm) — official RKLLM toolkit and runtime, by airockchip; support list and license as published there (accessed December 2026).
- Chip specifications: manufacturer Brief Datasheets via our [datasheets index](/docs/datasheets/).
