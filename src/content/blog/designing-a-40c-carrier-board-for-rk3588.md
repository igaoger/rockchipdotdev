---
title: "RK3588 in December: An LLM-Ready Edge Box, CosmoEdge Support and Armbian Encoder Work"
slug: designing-a-40c-carrier-board-for-rk3588
noindex: false
category: Engineering Notes
author: Hardware Engineering Team
date: "2026-12-17"
updated: "2026-12-17"
readMinutes: 6
chips:
  - RK3588
image: /assets/aiot.webp
imageAlt: Rockchip RK3588 edge AI box deployed as an industrial terminal
excerpt: "Three December developments worth knowing if you build on RK3588: Geniatech's APC3588-V2 pairs the SoC with an RK1828 accelerator for local 7B-class LLMs, the open-source CosmoEdge engine adds RK3588 support, and Armbian lands new encoder options for the chip."
seoTitle: "RK3588 News: APC3588-V2, CosmoEdge, Armbian | rockchip.dev"
seoDescription: "December RK3588 news: Geniatech's APC3588-V2 with RK1828 for local 7B LLMs, CosmoEdge v1.2 RK3588 support, and Armbian encoder updates."
---

*December brought three RK3588 developments that matter for product teams: a shipping edge box with dedicated LLM acceleration, a new open-source video analytics option, and fresh encoder support in Armbian.*

## Geniatech APC3588-V2: RK3588 plus an RK1828 coprocessor

Geniatech has announced the APC3588-V2, an RK3588 edge AI box with an integrated RK1828 AI coprocessor on an M.2 card. The split of labour is the interesting part. The RK3588 keeps doing what it is good at — hardware video decode up to 8K, multi-screen output, and detection and recognition models on its built-in 6 TOPS NPU. The RK1828 takes the generative AI workload: up to 20 TOPS of INT8 compute with 5GB of 3D-stacked in-package DRAM, supporting offline inference of 3B–7B parameter LLMs and VLMs such as Qwen and LLaMA2, subject to model, quantization and software implementation.

That in-package memory is the point. On a conventional board, a 7B-class model competes with video pipelines and the OS for system RAM and bandwidth. Giving the accelerator its own DRAM keeps token generation from starving everything else on the SoC.

### APC3588-V2 at a glance

| | |
| --- | --- |
| SoC | Rockchip RK3588, 6 TOPS built-in NPU |
| AI coprocessor | RK1828 on M.2, up to 20 TOPS INT8, 5GB in-package DRAM |
| Local models | 3B–7B parameter LLMs and VLMs, offline |
| Networking | Dual Gigabit Ethernet, Wi-Fi 6, optional 4G/5G and PoE |
| Industrial I/O | Dual RS232, GPIO, UART, SPI, I2C |
| Software | Android 14, Debian 11, Buildroot; RKNN, TensorFlow, PyTorch, ONNX |
| Temperature | 0°C to 60°C commercial, −40°C to 85°C industrial configurations |

Geniatech says the box is ready for volume production and aimed at AI NVR, industrial, retail and signage deployments. Pricing has not been published, so treat any number you see elsewhere as unconfirmed. For teams evaluating local LLM features on RK3588-class hardware, this is a useful reference point for what a production configuration looks like — and a reminder that the accelerator's memory, not just its TOPS rating, decides which models are practical.

## CosmoEdge v1.2 adds RK3588 support

CosmoEdge, an open-source edge AI video analytics engine written in C++17 under the Apache-2.0 licence, has added Rockchip RK3588 support in its v1.2 line. The engine connects to RTSP, ONVIF or GB28181 cameras, decodes each stream once in hardware, and runs four to six detections simultaneously on that single decode — hard-hat, workwear and open-flame monitoring are the examples the project leads with. A web canvas offers 16 draggable operator modules for building pipelines, and uncertain cases can be routed to a vision-language model for a second look.

One accuracy note for engineers planning around it: in the v1.2.0 release, ready-made open packages cover other chips (Sophon BM1688 and CV186X, Rockchip RK3576 and RV1126B), while RK3588 is supported through a source build using RKNN inference with the MPP/RGA media backend and RK3588-specific models. That is still a meaningful step — the RK3588 path exists and is documented — but budget the build time rather than expecting an install package on day one.

## Armbian: new RK3588 encoder options

Armbian's December GitHub Highlights include several RK3588 encoder items: a dual-core VEPU580 overlay for the chip, an optional `rk3588-rkvenc-dkms` encoder package for the current and edge kernels, and `rk3588-vepu580-mpp-tools` encoder tools for the Orange Pi 5 Ultra. Hardware encoding has historically been the awkward corner of mainline-flavoured RK3588 Linux, so packaged, optional encoder paths are welcome news for anyone building NVR, streaming or transcoding products on Armbian rather than a vendor BSP.

As always with community kernels, validate against your exact board and workload before committing a product to it — encoder behaviour under sustained multi-stream load is where paper support and field support diverge.

## What this means for RK3588 product plans

None of these three items changes the RK3588 silicon, but together they widen what a product team can credibly ship on it: local 7B-class language models next to 8K video, an open-source analytics stack that now speaks RKNN on this chip, and better encoder options outside the vendor BSP. If you are scoping an RK3588 design for 2027 — with or without an RK1828-class coprocessor — our engineering desk in Shenzhen can review the architecture before you commit to a carrier board.

---

*Sources: Geniatech APC3588-V2 announcement (geniatech.com) and CNX Software's 1 December 2026 report; CosmoEdge v1.2.0 release notes and repository (github.com/cosmo-wander-ai/cosmo-edge); Armbian GitHub Highlights, December 2026 (blog.armbian.com). Specifications are as published by those sources; pricing for the APC3588-V2 had not been published at the time of writing.*
