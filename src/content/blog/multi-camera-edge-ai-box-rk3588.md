---
title: "RK3588 + RK1828 Edge AI Box: Architecture and Implementation"
slug: multi-camera-edge-ai-box-rk3588
noindex: false
badge: RK3588 · Edge AI
type: Solution Architecture
chip: RK3588
chipKey: rk3588
relatedPosts:
  - designing-a-40c-carrier-board-for-rk3588
  - rk3588-vs-rk3576
relatedSolutions:
  - edge-ai-compute-box
seoTitle: "RK3588 + RK1828 Edge AI Box Architecture | Rockchip Cases & Blog"
seoDescription: "How an RK3588 + RK1828 edge AI box is architected: 6 TOPS vision NPU plus up to 20 TOPS INT8 accelerator for local LLM/VLM, dual GbE, industrial I/O."
category: Case Studies
date: "2026-12-20"
author: Solutions Engineering Team
excerpt: "How an RK3588 + RK1828 edge AI box is architected: 6 TOPS vision NPU plus up to 20 TOPS INT8 accelerator for local LLM/VLM, dual GbE, industrial I/O."
chips:
  - RK3588
tags:
  - RK3588
  - RK1828
  - Case Study
  - Edge AI
---

*Short answer: an RK3588 + RK1828 edge AI box splits the workload across two pieces of silicon. The RK3588 SoC handles video decode/encode, display, networking, industrial I/O and always-on computer vision on its built-in 6 TOPS NPU, while the RK1828 accelerator card adds up to 20 TOPS INT8 for larger on-device models such as local LLM/VLM inference. This page walks through what that combination can implement, how the architecture is put together, and where it fits.*

> **About this page:** This is a technical solution write-up based on published manufacturer specifications for this class of design. It describes an architecture pattern, not a product we sell, and this site is not affiliated with Rockchip. Figures that are not published — sustained throughput, thermal behaviour under load, camera channel counts — are marked as to be confirmed rather than estimated.

## Contents

- [What this architecture can implement](#what-this-architecture-can-implement)
- [Reference specification](#reference-specification)
- [How the implementation works](#how-the-implementation-works)
- [Where it fits — and where it does not](#where-it-fits--and-where-it-does-not)
- [FAQ](#faq)
- [Sources](#sources)

## What this architecture can implement

Pairing RK3588 with an RK1828 accelerator covers three workload classes in one box:

- **Multi-camera video analytics / AI NVR.** Hardware decode up to 8K@60 (H.265/VP9/AVS2), H.264 up to 8K@30 and AV1 up to 4K@60, with encode up to 8K@30. Dual Gigabit Ethernet lets the camera network and the uplink stay on separate interfaces, which is the usual NVR topology.
- **Always-on vision inference.** The RK3588's built-in NPU (up to 6 TOPS) is sized for detection, classification and tracking running continuously on camera streams, without contending with bursty workloads.
- **Local large-model inference.** The RK1828 accelerator (up to 20 TOPS INT8, optional/configuration dependent) is the part intended for larger on-device models — offline LLM/VLM features that the SoC NPU was not sized for. Keeping this on separate silicon means the vision pipeline keeps its NPU time, and cost-sensitive variants can leave the accelerator unpopulated.

Around that compute core, the platform provides the interfaces industrial deployments expect: RS232 ×2, GPIO/UART/SPI/I2C expansion headers, USB 3.0/2.0 host and USB OTG, dual-band Wi-Fi 6 with Bluetooth 5.0, optional 4G/5G via Mini-PCIe, optional PoE, a built-in watchdog and RTC for unattended 24/7 operation, and Android 14 / Debian 11 / Buildroot software options. Two temperature grades are achievable on the same 150×120 mm platform: 0°C to 60°C commercial and −40°C to 85°C industrial.

One implementation constraint to plan around: HDMI input and the accelerator module compete for the same board resources, so HDMI capture is typically not populated when the RK1828 is fitted. The configuration has to be chosen up front — capture-centric or accelerator-centric.

## Reference specification

The table below is a published reference specification for this architecture class (manufacturer datasheet, accessed December 2026). It is a benchmark for scoping your own design, not a quotation.

| Item | Reference specification |
| --- | --- |
| SoC | Rockchip RK3588 / RK3588J, quad Cortex-A76 + quad Cortex-A55, up to 2.4 GHz |
| GPU | Mali-G610 MP4 |
| AI compute | RK3588 NPU up to 6 TOPS; RK1828 accelerator up to 20 TOPS INT8 (optional / configuration dependent) |
| Memory | 4 GB DDR, 8/16/32 GB optional |
| Storage | 64 GB eMMC, 128/256 GB optional; SATA ×1 |
| Video decode | Up to 8K@60 H.265/VP9/AVS2; H.264 up to 8K@30; AV1 up to 4K@60 |
| Video encode | Up to 8K@30 H.265/H.264 |
| Display / capture | HDMI out ×2, HDMI in ×1 (not populated by default with RK1828 fitted), Type-C DP output |
| Network | 2× Gigabit Ethernet, dual-band Wi-Fi 6, Bluetooth 5.0, optional 4G/5G via Mini-PCIe, optional PoE |
| I/O | USB host 3.0/2.0, USB OTG 2.0 (Type-C), RS232 ×2, I2C ×2, GPIO/UART/SPI/I2C expansion headers, microphone-array FPC, SPDIF, infrared receiver |
| OS | Android 14 / Debian 11 / Buildroot |
| Size / power | 150×120 mm; DC 12 V/2 A, optional PoE |
| Temperature | 0°C to 60°C commercial; −40°C to 85°C industrial |

## How the implementation works

**Workload split.** Video pipelines run on the RK3588's hardware codec and ISP path; detection/tracking models run on the SoC NPU; the RK1828 is invoked for the larger model work — for example re-checking detection results with a vision-language model, or answering operator queries with a local LLM. Because the two NPUs are independent, a burst of large-model inference does not stall the always-on vision pipeline.

**Networking topology.** With two Gigabit Ethernet ports, cameras sit on one interface and the site uplink on the other, so camera traffic never shares a link with management or cloud traffic. Wi-Fi 6 / 4G / 5G options cover sites where wired uplink is not available, and PoE simplifies installation where the box is mounted away from mains power.

**Industrial integration.** RS232 and the GPIO/UART/SPI/I2C headers connect PLCs, sensors, relays and alarm panels directly, without USB-serial adapters. The watchdog and RTC handle unattended recovery and timekeeping across power interruptions — both are prerequisites for a box that has to run 24/7 in a cabinet nobody opens.

**Thermal and grade selection.** The same board design can be built in commercial (0°C to 60°C) or industrial (−40°C to 85°C) grade, largely a component-selection and validation exercise. Sustained NPU throughput and thermal behaviour under full load are not published figures for this class of design; they have to be measured on the target configuration, and we do not estimate them here.

**Software stack.** Android 14 suits signage and kiosk-style products with a managed app layer; Debian 11 suits headless analytics and gateway roles; Buildroot suits fixed-function appliances where boot time and image size matter. The choice should follow the product's update and maintenance model, not habit.

## Where it fits — and where it does not

Fits: multi-camera AI NVR and edge video analytics, digital signage with on-device inference, industrial control that needs local vision plus serial I/O, and products that need an offline large-model option without moving to an x86 + discrete GPU design.

Does not fit: designs that need HDMI capture and the RK1828 accelerator populated at the same time (they compete for board resources), and battery-powered products — this is a 12 V mains/PoE class of box. Camera channel counts at a given resolution, sustained inference throughput and pricing are configuration-dependent and need to be confirmed during scoping.

## FAQ

**Why two NPUs instead of one bigger one?**
Because the workloads differ in shape. Always-on vision needs steady, low-latency inference next to the video pipeline — that is the RK3588's 6 TOPS NPU. Large-model inference is bursty and memory-hungry — that is what the RK1828 accelerator adds, up to 20 TOPS INT8. Separating them keeps both predictable, and the accelerator can be omitted on variants that do not need it.

**Can this architecture run a local LLM?**
That is the RK1828's role: larger on-device models, including offline LLM/VLM inference. Practical model size depends on the accelerator configuration and quantization; specific model sizes and token rates are not published reference figures and should be validated on the target build.

**What temperature range can be implemented?**
0°C to 60°C commercial and −40°C to 85°C industrial grades are both published for this platform class.

**RK3588 + RK1828, or RK3576 alone?**
If the product needs 6 TOPS-class vision plus a local large-model option, the RK3588 + RK1828 split is the pattern. If 4K video, 6 TOPS vision and lower cost matter more than the accelerator option, RK3576 is usually the better starting point — see our [RK3588 vs RK3576 comparison](/blog/rk3588-vs-rk3576/).

**We want this architecture customised — where do we start?**
Send us the camera count, model types, I/O list and temperature range via the [services page](/services/) or the enquiry form, and we will map it to an RK3588, RK3576 or RV1126B design with a carrier board and production plan.

## Sources

- Manufacturer datasheet for this RK3588 + RK1828 edge AI box reference design (specifications above), accessed December 2026
- Related reading on this site: [RK3588 ecosystem updates](/blog/designing-a-40c-carrier-board-for-rk3588/), [RK3588 vs RK3576 comparison](/blog/rk3588-vs-rk3576/), [Edge AI compute box solution](/solutions/edge-ai-compute-box/)

*Specifications are published reference figures at the time of writing and may change. This site is an independent design-house website and is not affiliated with Rockchip.*
