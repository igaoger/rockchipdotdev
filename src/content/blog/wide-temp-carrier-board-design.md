---
title: "RV1126B AI IP Camera: Architecture and Implementation"
slug: wide-temp-carrier-board-design
noindex: false
badge: RV1126B · IPC
type: Case Study
chip: RV1126B
chipKey: rv1126b
relatedPosts:
  - rv1126b-ai-vision-explained
  - rknn-toolkit2-guide
relatedSolutions:
  - edge-ai-compute-box
seoTitle: "RV1126B AI IP Camera Architecture | Rockchip Cases & Blog"
seoDescription: "How an RV1126B AI IP camera is architected: 12MP ISP plus 8MP AI-ISP, 3 TOPS NPU, up to five camera inputs, 4K45 H.265 encode and Gigabit Ethernet."
category: Case Studies
date: "2026-12-23"
author: Solutions Engineering Team
excerpt: "How an RV1126B AI IP camera is architected: 12MP ISP plus 8MP AI-ISP, 3 TOPS NPU, up to five camera inputs, 4K45 H.265 encode and Gigabit Ethernet."
chips:
  - RV1126B
tags:
  - RV1126B
  - Case Study
  - IPC
  - ISP
  - Edge AI
---

*Short answer: the [RV1126B](/chips/rv1126b/) is built for one product shape — a camera with a network connection that detects events on-device. A 12 MP ISP and a separate 8 MP AI-ISP handle image quality including low light, the 3 TOPS NPU runs detection without sending raw video upstream, and the 4K@45 H.265 encoder plus Gigabit Ethernet cover recording and streaming. The quad Cortex-A53 exists to run that pipeline, not to be a general-purpose application processor.*

> **About this page:** This is a technical solution write-up based on published manufacturer specifications for this class of design. It describes an architecture pattern, not a product we sell, and this site is not affiliated with Rockchip. Figures that are not published — sustained detection frame rate on your model, night-time range with your sensor and illuminator, standby power in your sleep state — are marked as to be confirmed rather than estimated.

## Contents

- [What this architecture can implement](#what-this-architecture-can-implement)
- [Reference specification](#reference-specification)
- [How the implementation works](#how-the-implementation-works)
- [Where it fits — and where it does not](#where-it-fits--and-where-it-does-not)
- [FAQ](#faq)
- [Sources](#sources)

## What this architecture can implement

An AI IP camera has four jobs at once: produce a clean image day and night, decide locally whether something in that image matters, encode and deliver streams, and stay reachable and maintainable for years. On RV1126B those jobs map onto dedicated silicon:

- **Day/night imaging.** The 12M@30fps ISP handles the conventional pipeline while the separate 8M@30fps AI-ISP applies learned denoising and low-light enhancement in hardware. Night image cleanup therefore does not consume NPU budget — detection and enhancement run in parallel instead of competing.
- **On-device detection.** The 3 TOPS INT8 NPU (INT4/INT8/INT16/FP16 mixed precision) covers the workloads IPC products actually ship: person and vehicle detection, face attributes, plate reads, and event filtering that cuts false alarms. Events leave the camera; raw video stays on it, which is both a privacy and a bandwidth decision.
- **Multi-camera and dual-spectrum variants.** Up to five camera inputs share 2×4-lane or 4×2-lane MIPI CSI, with DVP/BT.656/BT.1120 and a thermal-imaging input besides. That enables binocular, panoramic-stitch and visible-plus-thermal designs on one SoC — subject to the lane budget in the FAQ below.
- **Streaming and recording.** Hardware encode reaches 4K@45 in H.264/H.265, above the 4K30 main stream most installations record, leaving headroom for a sub-stream and snapshot path. Gigabit Ethernet over RGMII is the wired uplink; two SDIO 3.0 slots take Wi-Fi modules where the product needs them.
- **Always-on behaviour.** A 300 MHz RISC-V MCU and an always-on vision (AOV) low-power mode support wake-on-event designs such as battery doorbells. Published standby figures vary by vendor and mode, so measure your own sleep state instead of quoting one.

## Reference specification

SoC capabilities below are the published manufacturer figures, cross-checked as described in Sources; carrier-board items are implementation choices, marked as such.

| Item | Detail |
| --- | --- |
| SoC | RV1126B: 4× Cortex-A53 up to 1.6 GHz (industrial RV1126BJ: 1.3 GHz) + 300 MHz RISC-V MCU |
| NPU | 3 TOPS @ INT8, INT4/INT8/INT16/FP16 mixed precision |
| ISP | 12M@30fps ISP + separate 8M@30fps AI-ISP |
| Camera input | 2×4-lane or 4×2-lane MIPI CSI, up to 5 inputs; DVP/BT.656/BT.1120; thermal input |
| Video | Encode 4K@45 H.264/H.265; decode 4K@30; display 1080p60 MIPI DSI |
| Memory / storage | 32-bit DDR3L/DDR4/LPDDR3/LPDDR4; eMMC 4.51, SPI NAND/NOR |
| Network / I/O | Gigabit RGMII Ethernet; USB 3.0 + USB 2.0; 2× SDIO 3.0; 2× CAN; integrated audio codec |
| Graphics | No 3D GPU; 2D RGA engine for scaling, rotation and format conversion |
| Variants | RV1126B commercial; RV1126BJ industrial (−40 °C to +85 °C); RV1126BM automotive |
| Package | FCCSP 14×14 mm; PMIC to be confirmed against the datasheet for your order code |
| Power / enclosure | PoE or DC input, IR illuminator, heater and sealed housing are carrier/product design choices |

## How the implementation works

**Sensor and lens first.** Budget the sensor against two ceilings separately: the 12 MP ISP path for the recorded image and the 8 MP AI-ISP path for enhanced output. A 12 MP sensor does not mean 12 MP of AI-enhanced video. Sensor tuning — exposure, white balance, noise behaviour at night — decides field image quality more than any headline spec, and it has to be done with your sensor, lens and illuminator, not a reference set.

**Pipeline partitioning.** Keep each block on its own job: ISP/AI-ISP for image quality, the 2D RGA for scaling and format conversion into model input size, the NPU for detection, the encoder for streams, and the A53 cores for networking, event logic and device management. Models are converted and quantized with [RKNN-Toolkit2](/blog/rknn-toolkit2-guide/); keep sensitive layers at higher precision, quantize the rest, and measure accuracy on your own footage rather than trusting a TOPS figure.

**Carrier board.** The SoC provides controllers, not a finished camera: Ethernet magnetics and surge protection, PoE or wide-voltage DC input, IR LED drive, audio, alarm I/O and storage are carrier decisions. For outdoor or industrial installs, choose the RV1126BJ variant and review every carrier component against the −40 °C to +85 °C target — the SoC grade alone does not make the product wide-temperature. Confirm the exact order code, temperature grade and lifecycle status against the official datasheet before committing a production BOM.

**Thermal design.** A sealed camera housing in sun load is where headline TOPS stop being the deciding number. Sustained encode plus detection in a closed enclosure must be measured on the actual housing; treat sustained frame rate and skin temperature as to be confirmed during bring-up, and give the SoC a conduction path to the housing wall from the start.

## Where it fits — and where it does not

**Fits:** AI IP cameras and multi-camera inspection heads, smart door locks and doorbells, dual-spectrum visible-plus-thermal cameras, and any camera-first product where detection on-device matters more than general compute. Our [RV1126B vision guide](/blog/rv1126b-ai-vision-explained/) walks through the silicon in more detail.

**Does not fit:** products that stop being camera-first — a rich Android-style UI, 4K display output, PCIe expansion or heavy general compute. There is no 3D GPU and display output tops out at 1080p60; that is [RK3576](/chips/rk3576/) or [RK3588](/chips/rk3588/) territory, with the camera as one input among many. At the other end, a single low-resolution stream with no on-device detection is over-served here.

Planning an AI camera on RV1126B? [Send us the project brief](/services/#brief) — sensor and resolution, camera count, night-performance target, detection model, power and enclosure constraints — and our Shenzhen FAE desk will scope the design with you.

## FAQ

**How many cameras can it really take?**
Up to five inputs, sharing 2×4-lane or 4×2-lane MIPI CSI. Five full-resolution, high-frame-rate streams at once is a lane-budget question: work out lanes, resolution and frame rate per sensor before promising a configuration.

**Is 3 TOPS enough for person and vehicle detection?**
That class of model is exactly what the part is positioned for, with mixed precision to trade accuracy against throughput. The honest check is your quantized model on your footage: sustained frame rate depends on model size, input resolution and thermal headroom, and is to be confirmed on hardware.

**Does it support wide-temperature outdoor use?**
The RV1126BJ industrial variant is published for −40 °C to +85 °C at the lower 1.3 GHz clock. The product still needs carrier components, optics and housing rated for the same range; confirm the grade for your order code rather than assuming it from the family name.

**Can it run a display UI?**
Only a simple one. Output is 1080p60 MIPI DSI with no 3D GPU, so plan on a lightweight preview or intercom screen, not an Android-style interface.

## Sources

- Chip specifications: manufacturer product page and vendor-published RV1126B documentation, cross-checked across sources that agree on CPU, NPU, ISP, video and I/O figures; see our [datasheets index](/docs/datasheets/) and the [RV1126B chip page](/chips/rv1126b/). Standby-power and CAN-variant details differ between sources and are flagged rather than asserted.
- NPU toolchain: official RKNN-Toolkit2 repository, introduced in our [RKNN-Toolkit2 guide](/blog/rknn-toolkit2-guide/).
