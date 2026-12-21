---
title: "RKNN Model Zoo: Ready-Made NPU Examples for RK3588, RK3576 and RK3566"
slug: rknn-model-zoo-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-21"
readMinutes: 6
chips:
  - RK3588
  - RK3576
  - RK3566
excerpt: "The RKNN Model Zoo is the official example collection for Rockchip NPUs: YOLO, RetinaFace, PP-OCR, Whisper, CLIP and MobileSAM deployments with Python and C APIs, plus FPS benchmarks per chip."
seoTitle: "RKNN Model Zoo Guide: NPU Examples & FPS for Rockchip SoCs"
seoDescription: "What the official RKNN Model Zoo contains — YOLO, OCR, Whisper, CLIP examples with Python and C RKNN APIs and per-chip FPS benchmarks for RK3588, RK3576, RK3566 and RV1126B."
tags:
  - RK3588
  - RK3576
  - RK3566
  - Guide
  - Edge AI
  - NPU
---

*Short answer: the RKNN Model Zoo is Rockchip's official collection of worked NPU deployments — detection, face, OCR, speech and vision-language examples with both Python and C code, and published FPS benchmarks per chip. Its real value in a product programme is de-risking: before you commit to a chip or a model architecture, the zoo shows what frame rate the vendor itself achieves on the [RK3588](/chips/rk3588/), [RK3576](/chips/rk3576/), [RK3566](/chips/rk3566/) and RV1126B.*

> **About this page:** a project introduction based on the public repository, with credit to the original project and author. This site is not affiliated with Rockchip, and the examples are not our work — we build on them in customer products.

## Contents

- [What the project contains](#what-the-project-contains)
- [Supported chips](#supported-chips)
- [How to use it in a product programme](#how-to-use-it-in-a-product-programme)
- [FAQ](#faq)
- [Sources](#sources)

## What the project contains

Each example is a complete deployment, not a fragment: model conversion notes, pre- and post-processing, and inference code in both Python (via RKNN-Toolkit-Lite2) and C (via the C API runtime). The catalogue spans the model families most edge products need:

- **Object detection and segmentation** — YOLO-family detectors and MobileSAM, the usual starting point for camera analytics and AI NVR features.
- **Face and OCR** — RetinaFace and PP-OCR pipelines for access control, attendance and document capture terminals.
- **Speech and multimodal** — Whisper speech recognition and CLIP-style vision-language examples, which show how far the larger NPUs can be pushed beyond classic vision.

Published FPS figures accompany the examples, measured by the vendor on reference platforms. Treat them as a feasibility ceiling for your own pipeline: your camera input, pre-processing and post-processing overhead come on top.

## Supported chips

| Item | Detail |
| --- | --- |
| Project | RKNN Model Zoo (airockchip/rknn_model_zoo) |
| Author | airockchip (Rockchip's official AI organisation on GitHub) |
| Applicable chips | RK3562, RK3566, RK3568, RK3576, RK3588 series; RV1126B |
| Example families | YOLO detection, RetinaFace, PP-OCR, Whisper, CLIP, MobileSAM |
| APIs | Python (RKNN-Toolkit-Lite2) and C (RKNN C API) |
| License | Apache-2.0 |

## How to use it in a product programme

1. **Chip selection first.** Run the closest zoo example on candidate chips — or read the published FPS table — to see whether your target model class fits the RK3566, needs the RK3576, or justifies the RK3588. This is faster and more honest than comparing TOPS headlines.
2. **Pipeline skeleton.** The example's pre/post-processing structure (resize and colour conversion, ideally offloaded to the RGA accelerator) transfers directly to your own model; swap in your converted `.rknn` file from [RKNN-Toolkit2](/blog/rknn-toolkit2-guide/).
3. **Performance budget.** Vendor FPS minus your input and application overhead gives a defensible frame-rate commitment for the product specification, with the gap measured on your board during bring-up.

For language-model workloads specifically, the companion [RKNN-LLM](/blog/rknn-llm-guide/) toolkit covers LLM and vision-language deployment; the zoo's Whisper and CLIP examples are the bridge between classic vision and that larger-model world.

Want a model-and-chip feasibility check for your product? [Send us the project brief](/services/#brief) — model type, input resolution, target frame rate — and our Shenzhen FAE desk will scope it against the right SoC.

## FAQ

**Can I ship the example code in a commercial product?**
The repository is Apache-2.0, so the code can be reused with attribution. Individual model weights may carry their own licenses — check each example before shipping.

**Are the published FPS numbers guaranteed on my board?**
No. They are vendor measurements on reference platforms; memory configuration, thermals and your surrounding pipeline move the result. Use them for selection, then measure on your hardware.

**Does the zoo replace RKNN-Toolkit2?**
No, they are complementary: the zoo shows finished deployments, while RKNN-Toolkit2 converts and quantizes your own trained model.

## Sources

- Project repository: [airockchip/rknn_model_zoo](https://github.com/airockchip/rknn_model_zoo) — official deployment examples, by airockchip; example list, support list and license as published there (accessed December 2026).
- Chip specifications: manufacturer Brief Datasheets via our [datasheets index](/docs/datasheets/).
