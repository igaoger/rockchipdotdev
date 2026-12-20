---
title: "RV1126B AI Vision: 12MP ISP and 3 TOPS NPU Explained"
slug: rv1126b-ai-vision-explained
noindex: false
category: Chip Guides
author: Vision Solutions Team
date: "2026-12-19"
updated: "2026-12-19"
readMinutes: 7
chips:
  - RV1126B
excerpt: "RV1126B pairs a 12MP ISP and 8MP AI-ISP with a 3 TOPS NPU, up to five camera inputs and 4K45 H.265 encode. What each spec means for IPC, door locks and multi-camera edge AI — and where it stops fitting."
seoTitle: "RV1126B AI Vision: 12MP ISP and 3 TOPS NPU Explained | Rockchip Blog"
seoDescription: "RV1126B explained: quad Cortex-A53, 3 TOPS NPU, 12MP ISP plus 8MP AI-ISP, up to five cameras and 4K45 encode. When this vision SoC fits IPC and edge AI."
tags:
  - RV1126B
  - Guide
  - Edge AI
  - ISP
---

*RV1126B is a camera-first SoC: the ISP and NPU are the product, the quad Cortex-A53 exists to run them.*

## The short answer

### RV1126B key specs (vendor-published, cross-checked)

| | |
| --- | --- |
| CPU | 4× Cortex-A53 up to 1.6 GHz (RV1126BJ industrial: 1.3 GHz) + 300 MHz RISC-V MCU |
| NPU | 3 TOPS INT8 · INT4/INT8/INT16/FP16 mixed precision |
| ISP | 12M@30fps ISP + separate 8M@30fps AI-ISP |
| Camera input | 2×4-lane or 4×2-lane MIPI CSI, up to 5 inputs · DVP/BT.656/BT.1120 · thermal input |
| Video | 4K@45 H.264/H.265 encode · 4K@30 decode · 1080p60 MIPI DSI out |
| Memory / storage | 32-bit DDR3L/DDR4/LPDDR3/LPDDR4 · eMMC 4.51 · SPI NAND/NOR |
| I/O | USB 3.0 + USB 2.0 · Gigabit RGMII · 2× CAN · 2× SDIO 3.0 · no 3D GPU, 2D RGA only |
| Variants | RV1126B · RV1126BJ (industrial, −40 °C to +85 °C) · RV1126BM (automotive) |

The <strong>RV1126B</strong> is Rockchip's current-generation 4K vision SoC, and it is built the other way round from an application processor: the camera pipeline is the product, and the quad Cortex-A53 CPU exists to run it. If your product is a camera with a network connection — an IP camera, a smart door lock, a multi-camera inspection head — that priority list is exactly right, and you get a 12-megapixel ISP, a separate AI-ISP and a 3 TOPS NPU in one FCCSP package instead of stitching those blocks together yourself.

It stops fitting when the product stops being camera-first. There is no 3D GPU, display output tops out at 1080p60, and the A53 cores will not carry a rich Android UI or heavy general compute. For those, step up to an application processor such as the <a href="/chips/rk3576/">RK3576</a> or <a href="/chips/rk3588/">RK3588</a> and treat the camera as one input among many. The rest of this guide walks the specs in the order they usually decide a design.

## 12MP ISP plus a separate 8MP AI-ISP

Two imaging blocks run side by side: a conventional ISP rated at 12M@30fps and a dedicated AI-ISP at 8M@30fps. The split matters more than the headline numbers. Learned denoising and low-light enhancement happen in the AI-ISP hardware, so they do not consume the 3 TOPS NPU budget — night-time image cleanup and person detection run in parallel instead of competing for the same accelerator.

For smart IPC and door-lock products this is the spec that decides image quality at night, which is when these products earn their keep. Cleaner frames also help everything downstream: the encoder spends fewer bits on noise, and the NPU sees a sharper input, which usually buys more detection accuracy than a bigger model would. Budget your sensor choice against the 12MP ceiling and the AI-ISP's 8MP path separately — a 12MP sensor does not mean 12MP of AI-enhanced output.

## 3 TOPS of on-device inference

The NPU is rated at 3 TOPS INT8 with INT4/INT8/INT16/FP16 mixed-precision support, and Rockchip positions it for on-device models up to 2B parameters. In camera terms that covers the workloads that actually ship: person and vehicle detection, face attributes, plate reads, and event filtering that keeps false alarms — and cloud bills — down. Mixed precision is the practical lever: keep sensitive layers at higher precision, quantize the rest, and measure accuracy on your own footage rather than trusting a TOPS figure.

On-device inference is also a privacy and bandwidth decision: events leave the camera, raw video stays on it. For multi-camera sites that difference decides whether the network design is trivial or a project of its own. Models are deployed through Rockchip's RKNN toolchain, so confirm your framework export path (ONNX is the common route) before committing the algorithm team.

## Multi-camera input and the 4K45 encoder

Camera input is 2×4-lane or 4×2-lane MIPI CSI with up to five simultaneous inputs, plus DVP/BT.656/BT.1120 and a thermal-imaging input for dual-spectrum products. Hardware multi-camera stitching and stabilization are part of the platform pitch, which is what makes binocular and panoramic designs feasible on one chip. Count lanes before you count cameras: five inputs share the same lane budget, so resolution and frame rate per stream trade against each other.

Encoding runs to 4K@45 and decoding to 4K@30 in H.264/H.265 — headroom above the 4K30 stream most installations record, which keeps multi-stream configurations (main stream, sub-stream, snapshot path) comfortable. Display output is 1080p60 over MIPI DSI, enough for a local preview or intercom screen, not for a signage product.

## CPU, memory and I/O: sized to the pipeline

Four Cortex-A53 cores run up to 1.6 GHz on the standard part (1.3 GHz on the industrial RV1126BJ), with a 300 MHz RISC-V MCU for always-on and real-time tasks. Memory is a 32-bit DDR3L/DDR4/LPDDR3/LPDDR4 interface and storage is eMMC 4.51 or SPI NAND/NOR — sized to the pipeline rather than to an app store. There is no 3D GPU, only a 2D RGA engine for scaling, rotation and format conversion, so plan any on-device UI accordingly.

The peripheral set is camera-product shaped: USB 3.0 plus USB 2.0, Gigabit Ethernet over RGMII, two CAN interfaces, and two SDIO 3.0 slots for Wi-Fi modules. An always-on vision (AOV) low-power mode supports battery and doorbell-style wake-on-event designs; published standby figures vary by vendor and mode, so measure your own sleep state instead of quoting one. Full pin and electrical details belong in the official datasheet — start from our <a href="/chips/rv1126b/">RV1126B chip page</a> and <a href="/docs/rv1126b/">Docs page</a>.

## Variants, and RV1126B vs the older RV1126

Choose the variant by deployment: the base <strong>RV1126B</strong> for commercial products, <strong>RV1126BJ</strong> for industrial temperature range (−40 °C to +85 °C, at the lower 1.3 GHz clock), and <strong>RV1126BM</strong> for automotive use. A pin-reduced RV1126B-P variant also appears in vendor listings. Confirm the exact order code, temperature grade and lifecycle status against the official datasheet before committing a production BOM — variant suffixes are where silent substitutions happen.

Against the older RV1126, the B revision moves from 32-bit Cortex-A7 to 64-bit Cortex-A53, raises the NPU from 2 to 3 TOPS, and adds the AI-ISP and richer multi-camera input. If you are maintaining an RV1126 design, treat the RV1126B as a redesign with a similar shape, not a drop-in: verify pin compatibility for your specific package variant before assuming the carrier survives.

## FAQ

<strong>Is the RV1126B good for an IP camera?</strong> Yes — that is its home turf: 12MP ISP, AI-ISP low-light path, 3 TOPS on-device detection and 4K45 H.265 encode in one chip, with Gigabit Ethernet for the uplink.

<strong>Can it run a display UI?</strong> Only a simple one. Output is 1080p60 MIPI DSI and there is no 3D GPU, so plan on a lightweight preview or settings screen, not an Android-style interface.

<strong>How many cameras can it really take?</strong> Up to five inputs, sharing 2×4-lane or 4×2-lane MIPI CSI. Five full-resolution high-frame-rate streams at once is a lane-budget question — work it out per sensor before promising it.

<strong>RV1126B or RK3576 for edge AI?</strong> Camera-first with modest CPU needs: RV1126B. Rich UI, 4K display, PCIe or much heavier compute: <a href="/chips/rk3576/">RK3576</a>. The deciding factor is whether the camera is the product or an accessory.

## Building a camera product on RV1126B?

We design custom Rockchip hardware in Shenzhen — sensor selection and tuning, carrier boards, thermal design and volume production. Send your camera count, resolution, night-performance target and enclosure constraints through the <a href="/services/">services page</a> enquiry form and we will reply with a platform recommendation, including when the honest answer is a different chip.

## Sources and caveats

Specs above are cross-checked across vendor-published RV1126B documentation (module and board vendor pages, accessed Dec 2026), which agree on the CPU, NPU, ISP, video and I/O figures quoted. Clock speed depends on grade (1.6 GHz standard, 1.3 GHz industrial), and published standby-power and CAN-variant details differ between sources, so those are flagged rather than asserted. This site is not affiliated with Rockchip; always confirm final parameters against the official Rockchip datasheet for your order code.
