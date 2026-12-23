---
title: "librga: Rockchip RGA 2D Acceleration for Video and AI Pipelines"
slug: librga-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-23"
readMinutes: 6
chips:
  - RK3588
  - RK3576
  - RK3566
excerpt: "librga is the userspace driver and IM2D API for Rockchip's RGA 2D accelerator — scaling, rotation, format conversion and blending in hardware, so the CPU and NPU spend their budget on inference instead of pixel shuffling."
seoTitle: "librga Guide: RGA 2D Acceleration on RK3588, RK3576, RK3566"
seoDescription: "What librga does, which Rockchip chips its prebuilt libraries support, how the IM2D API fits video and RKNN preprocessing pipelines, and the driver-version checks to make before shipping."
tags:
  - RK3588
  - RK3576
  - RK3566
  - Guide
  - Edge AI
  - Video
---

*Short answer: librga is the userspace driver and IM2D API for Rockchip's RGA (Raster Graphic Acceleration) unit, a dedicated 2D hardware accelerator for scaling, rotation, format conversion, bitBlt and alpha blending. In a camera or edge-AI product on [RK3566](/chips/rk3566/), [RK3576](/chips/rk3576/) or [RK3588](/chips/rk3588/), it is the piece that resizes and converts frames for the encoder, the display and the NPU in hardware — instead of burning Cortex-A cores on pixel shuffling.*

> **About this page:** a project introduction based on the public repository, with credit to the original project and author. This site is not affiliated with Rockchip, and librga is not our work — we build on it in customer products.

## Contents

- [What the project does](#what-the-project-does)
- [Supported chips — read the two lists](#supported-chips--read-the-two-lists)
- [How it fits a product pipeline](#how-it-fits-a-product-pipeline)
- [Version and driver checks before shipping](#version-and-driver-checks-before-shipping)
- [FAQ](#faq)
- [Sources](#sources)

## What the project does

Every video-plus-AI pipeline moves the same pixels several times: sensor or decoder output at one resolution and format, a resized copy at model input size, another copy for display, another for encode. Done on the CPU, those copies and conversions quietly consume the cores you budgeted for application logic, and they add latency to every frame.

The RGA unit exists to take that work off the CPU. librga, published by the airockchip organisation, implements the RGA userspace driver and exposes it through the IM2D API (C++ via `im2d.hpp`, C via `im2d.h`), with prebuilt `librga.so` / `librga.a` libraries, headers, samples and API documentation in English and Chinese. The repository README puts the current prebuilt API version at 1.10.6, and the code is Apache-2.0 licensed.

## Supported chips — read the two lists

The README maintains two lists, and the distinction matters for product planning:

- **RGA-equipped platforms** run long: RK3399, RK3566, RK3568, RK3588, RK3576, RK3562, RK3528, RK3506, RV1106, RV1103, RV1126, RV1109 and older parts among them.
- **Prebuilt libraries in the repository** cover a subset — including RK3566, RK3568, RK3588, RK3576, RK3562, RK3528, RK3506, RV1106, RV1103, RV1126 and RV1109. For a platform outside that subset, the README directs you to build from the SDK source tree instead.

Note what is not on either list as published: newer vision parts should not be assumed covered just because they contain a 2D engine. Check your exact SoC against the current README — and against the SDK you will actually ship — before designing the pipeline around librga.

## How it fits a product pipeline

**NPU preprocessing.** Detection models want a fixed input size and format; cameras and decoders rarely produce exactly that. Scaling, cropping, rotation and colour-format conversion through RGA feed the NPU without a CPU copy in between, which is the standard companion pattern to [RKNN-Toolkit2](/blog/rknn-toolkit2-guide/) deployments.

**Video paths.** The same operations serve multi-stream products: main stream to the encoder, sub-stream and preview scaled in hardware, on-screen overlays composited with alpha blending. Combined with hardware encode/decode, the CPU is left supervising rather than transcoding — the pattern our [ffmpeg-rockchip guide](/blog/ffmpeg-rockchip-guide/) describes from the FFmpeg side.

**Display and UI.** Rotation for portrait panels, scaling for mismatched panel resolutions and bitBlt-style composition are RGA jobs on parts where the GPU is busy — or, on camera-class SoCs with no 3D GPU, the only hardware 2D path available.

The product-level effect is budget, not a benchmark number: cores and memory bandwidth returned to inference, networking and application logic, and a frame path with fewer CPU round-trips. How much that is worth depends on your resolutions and stream count — measure it on your pipeline rather than quoting a generic figure.

## Version and driver checks before shipping

librga is versioned against the kernel RGA driver, and mismatches are the common integration failure. The README documents three driver generations — the multicore driver for RGA2/RGA3-equipped chips, the older RGA2 driver, and the original RGA driver — with compatibility-mode caveats: on the older drivers, IM2D interfaces added after API 1.3.2 are unavailable. It also gives the commands to read the running driver version from debugfs or procfs, and recommends updating the multicore driver to 1.3.13 or later.

For a shipping product, pin three things together in your image: kernel driver version, librga API version, and the prebuilt library variant for your libc and architecture (the repository ships Android NDK, aarch64 Linux, armhf and uClibc builds). Treat an SDK update as a re-validation of that trio, not a drop-in.

Building a camera, NVR or edge-AI product where preprocessing is eating your CPU budget? [Send us the project brief](/services/#brief) — SoC, stream count and resolutions, model input requirements — and our Shenzhen FAE desk will scope the pipeline with you.

## FAQ

**Is librga open source?**
Yes — the repository is Apache-2.0 licensed, with prebuilt libraries, headers, samples and documentation. Full source is also available through the Android and Linux SDK trees the README points to.

**Which chips can I use the prebuilt library on?**
The published prebuilt list includes RK3566, RK3568, RK3588 and RK3576 among others. If your SoC is not listed, build from SDK source and validate against your kernel driver version; do not assume coverage from the presence of a 2D engine alone.

**Does RGA replace the GPU or the NPU?**
No. RGA does 2D operations — scale, rotate, convert, blend. Inference stays on the NPU and 3D rendering on the GPU where present. RGA's job is moving pixels between those blocks efficiently.

**What breaks most often in integration?**
Driver/API version mismatch: a new librga against an old kernel driver silently loses newer IM2D interfaces in compatibility mode. Read the driver version on the target, match it to the README's adaptation table, and pin both in your image.

## Sources

- Project: airockchip/librga repository (Apache-2.0) — README for API version, supported-platform and prebuilt-library lists, driver adaptation and build variants, accessed 2026-12-23: https://github.com/airockchip/librga
- Companion pieces on this site: [RKNN-Toolkit2 guide](/blog/rknn-toolkit2-guide/), [ffmpeg-rockchip guide](/blog/ffmpeg-rockchip-guide/).
