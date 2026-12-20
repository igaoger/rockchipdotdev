---
title: "Geniatech APC3588-V2: RK3588 + RK1828 Edge AI Box (Public Case Reference)"
slug: multi-camera-edge-ai-box-rk3588
noindex: false
badge: RK3588 · Edge AI
type: Public Case Reference
chip: RK3588
chipKey: rk3588
relatedPosts:
  - designing-a-40c-carrier-board-for-rk3588
  - rk3588-vs-rk3576
relatedSolutions:
  - edge-ai-compute-box
seoTitle: "APC3588-V2 RK3588 Edge AI Box Case | Rockchip Cases"
seoDescription: "Public case reference: Geniatech APC3588-V2 pairs RK3588 (6 TOPS) with an RK1828 accelerator (up to 20 TOPS INT8) for AI NVR, signage and industrial control."
---

*Short answer: Geniatech's APC3588-V2 is a shipping, publicly documented example of the RK3588 used the way most edge-AI boxes actually use it — the SoC runs video, I/O and a 6 TOPS vision NPU, while a separate RK1828 accelerator card adds up to 20 TOPS INT8 for larger on-device models. It is a useful reference design pattern for AI NVR, digital signage and industrial control, and every specification below comes from the vendor's own product page.*

> **About this page:** This is a public case reference compiled from the manufacturer's published specifications. The APC3588-V2 is a Geniatech product, not a project delivered by our team, and this site is not affiliated with Rockchip or Geniatech. We publish cases like this so hardware teams can see how Rockchip silicon is being deployed in real products before specifying their own design.

## Contents

- [What the product is](#what-the-product-is)
- [Published specifications](#published-specifications)
- [Why this architecture matters](#why-this-architecture-matters)
- [Where it fits — and where it does not](#where-it-fits--and-where-it-does-not)
- [FAQ](#faq)
- [Sources](#sources)

## What the product is

The APC3588-V2 is an AI edge computing box built on the Rockchip RK3588 (an RK3588J variant is also listed) with an integrated RK1828 AI accelerator. Geniatech positions it for AI NVR, industrial control and digital signage, with Android 14, Debian 11 and Buildroot support, a built-in watchdog and RTC for 24/7 operation, and dual Gigabit Ethernet plus Wi-Fi 6 / Bluetooth 5.0, with optional 4G/5G and PoE.

Two details are worth noting for anyone specifying a similar box. First, the HDMI input is not populated by default when the RK1828 module is installed — accelerator and HDMI capture compete for the same board resources, so the configuration has to be chosen up front. Second, the vendor offers two temperature grades, 0°C to 60°C commercial and −40°C to 85°C industrial, on the same 150×120 mm platform.

## Published specifications

All figures below are as published by Geniatech on the APC3588-V2 product page (accessed December 2026). Pricing is not published; the vendor quotes OEM/ODM customers on inquiry.

| Item | Published specification |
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

## Why this architecture matters

The interesting engineering decision here is the split of AI work. The RK3588's built-in 6 TOPS NPU is well matched to always-on computer vision — detection, classification and tracking on camera streams — while the RK1828 card exists for the workloads the SoC NPU was not sized for, such as larger vision-language or language models running locally. Keeping those on separate silicon means the vision pipeline does not have to share NPU time with a model that runs in bursts, and the accelerator can be left unpopulated on cost-sensitive variants.

The rest of the specification follows the same pattern: dual Gigabit Ethernet for camera-side and uplink-side separation in NVR-style deployments, RS232 and GPIO headers for industrial peripherals, and a watchdog plus RTC so the box can recover unattended. None of this is exotic — which is exactly the point. It is a mainstream, manufacturable configuration of RK3588-class hardware, published in enough detail to benchmark your own design against.

## Where it fits — and where it does not

Fits: multi-camera AI NVR and video analytics at the edge, digital signage with on-device inference, industrial control panels that need local vision plus serial I/O, and any product that needs an offline large-model option without moving to an x86 + discrete GPU design.

Does not fit, based on the published specification: designs that need HDMI capture and the RK1828 accelerator at the same time (the vendor states HDMI in is not populated by default when the module is installed), and battery-powered products — this is a 12 V mains/PoE box. Channel counts for camera decoding, sustained NPU throughput and thermal behaviour under load are not stated on the product page and would need to be confirmed with the vendor or measured; we do not estimate them here.

## FAQ

**Is the APC3588-V2 your product?**
No. It is a Geniatech product. This page is a public case reference compiled from the manufacturer's published specifications, included so teams can study a real RK3588 deployment pattern. We design custom Rockchip hardware; we do not sell this box.

**How much AI compute does it have?**
Per the vendor: up to 6 TOPS from the RK3588 NPU, plus up to 20 TOPS INT8 from the RK1828 accelerator, which is optional and configuration dependent. TOPS figures are peak ratings, not sustained throughput.

**Can it run a local LLM?**
The RK1828 accelerator is the part intended for larger on-device models; the vendor's page does not publish model sizes or token rates for this box, so treat any specific LLM claim as to be confirmed with the vendor.

**What temperature range does it support?**
0°C to 60°C for the commercial version and −40°C to 85°C for the industrial version, as published.

**We want something similar but custom — where do we start?**
Send us the camera count, model types, I/O list and temperature range via the [services page](/services/) or the enquiry form, and we will map it to an RK3588, RK3576 or RV1126B design with a carrier board and production plan.

## Sources

- Geniatech, APC3588-V2 product page (specifications above): https://www.geniatech.com/product/apc3588-v2/
- Related reading on this site: [RK3588 in December: LLM-ready edge box and ecosystem updates](/blog/designing-a-40c-carrier-board-for-rk3588/), [RK3588 vs RK3576 comparison](/blog/rk3588-vs-rk3576/), [Edge AI compute box solution](/solutions/edge-ai-compute-box/)

*Specifications are the manufacturer's published figures at the time of writing and may change. This site is an independent design-house website and is not affiliated with Rockchip or Geniatech.*
