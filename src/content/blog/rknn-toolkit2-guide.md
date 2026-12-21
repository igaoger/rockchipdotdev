---
title: "RKNN-Toolkit2: Converting and Deploying Models on the Rockchip NPU"
slug: rknn-toolkit2-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-21"
readMinutes: 7
chips:
  - RK3588
  - RK3576
  - RK3566
excerpt: "RKNN-Toolkit2 is the official SDK that turns ONNX and other trained models into .rknn files for Rockchip NPUs: conversion, INT8 quantization with calibration, accuracy analysis and board-side runtime."
seoTitle: "RKNN-Toolkit2 Guide: ONNX to RKNN on RK3588, RK3576, RK3566"
seoDescription: "How RKNN-Toolkit2 converts and quantizes models for Rockchip NPUs, which chips it supports, and how the Lite2 and C runtimes deploy .rknn models on RK3588, RK3576 and RK3566 boards."
tags:
  - RK3588
  - RK3576
  - RK3566
  - Guide
  - Edge AI
  - NPU
---

*Short answer: RKNN-Toolkit2 is Rockchip's official NPU SDK. It converts a trained model (ONNX and other mainstream formats) into a `.rknn` file for a specific Rockchip NPU, quantizes it to INT8 with a calibration dataset, checks the accuracy loss before you flash anything, and ships with the board-side runtimes that execute the model. If your product runs inference on an RK3588, RK3576 or RK3566, this is the toolchain your model pipeline will go through.*

> **About this page:** a project introduction based on the public repository, with credit to the original project and author. This site is not affiliated with Rockchip, and the SDK is not our work — we integrate it into customer products.

## Contents

- [What the project does](#what-the-project-does)
- [Supported chips](#supported-chips)
- [How the workflow runs](#how-the-workflow-runs)
- [What it means for your product](#what-it-means-for-your-product)
- [FAQ](#faq)
- [Sources](#sources)

## What the project does

RKNN-Toolkit2 covers the full path from a model trained on a workstation to inference running on the board:

- **Model conversion** from ONNX and other mainstream training formats into the `.rknn` format the NPU driver executes.
- **Quantization** to INT8 (and mixed precision where supported) using a calibration dataset, which is what makes a model fit the NPU's throughput and memory budget.
- **Accuracy and performance evaluation** on the host and on the target board, so quantization loss and per-layer timing are visible before product integration.
- **Board-side runtimes** — RKNN-Toolkit-Lite2 for Python and the C API runtime — that load the `.rknn` file and run inference from your application.

## Supported chips

| Item | Detail |
| --- | --- |
| Project | RKNN-Toolkit2 (airockchip/rknn-toolkit2) |
| Author | airockchip (Rockchip's official AI organisation on GitHub) |
| Applicable chips | RK3588, RK3576, RK3566, RK3568, RK3562 series; RV1103, RV1106, RV1126B |
| Inputs | ONNX and other mainstream model formats |
| Output | `.rknn` model file per target NPU |
| Runtimes | RKNN-Toolkit-Lite2 (Python), C API runtime |
| License | Vendor SDK license — check the LICENSE file in the repository for commercial use |

The converted file is target-specific: a model converted for the [RK3588](/chips/rk3588/) NPU is not the file you ship on an [RK3566](/chips/rk3566/) product, so conversion belongs in your build pipeline, one artifact per SKU.

## How the workflow runs

1. **Export** the trained model to ONNX, with fixed input shapes where possible — dynamic shapes complicate quantization and NPU scheduling.
2. **Convert and quantize** with RKNN-Toolkit2 on the host, feeding a representative calibration set (a few hundred real inputs) so INT8 scales match your actual data distribution.
3. **Evaluate**: compare quantized accuracy against the float model and profile per-layer latency on the target board. If accuracy drops too far, the usual fixes are a better calibration set, keeping sensitive layers at higher precision, or retraining with quantization-aware training.
4. **Deploy** the `.rknn` file with the Lite2 or C runtime; pre- and post-processing typically stay on CPU or move to the RGA 2D accelerator so the NPU only does inference.

## What it means for your product

The practical consequence is that model choice and chip choice are one decision. A detection model that runs comfortably on the RK3588's 6 TOPS NPU may need a smaller backbone on the [RK3576](/chips/rk3576/) or RK3566, and the conversion report — not the TOPS headline — tells you the real frame rate and accuracy. Budget engineering time for calibration data collection: it is the single biggest factor in whether INT8 output matches your float baseline. Worked examples for common models are collected in the companion [RKNN Model Zoo](/blog/rknn-model-zoo-guide/), which is the fastest way to sanity-check expected performance before committing to a chip.

Planning an NPU product and want the conversion evaluated on your model first? [Send us the project brief](/services/#brief) — target chip, model type and frame-rate requirement — and our Shenzhen FAE desk will scope it.

## FAQ

**Is RKNN-Toolkit2 open source?**
It is published by Rockchip's official AI organisation, but under a vendor SDK license rather than a standard open-source license. Check the LICENSE file in the repository before commercial use.

**Can I run the same .rknn file on different chips?**
No. Conversion targets a specific NPU generation; convert once per chip in your product line.

**What if my model uses operators the NPU does not support?**
Unsupported operators fall back to CPU execution, which can dominate latency. The conversion and profiling reports show the split, and restructuring the model graph usually removes the worst fallbacks.

## Sources

- Project repository: [airockchip/rknn-toolkit2](https://github.com/airockchip/rknn-toolkit2) — official RKNN SDK, by airockchip; support list and license as published there (accessed December 2026).
- Chip specifications: manufacturer Brief Datasheets via our [datasheets index](/docs/datasheets/).
