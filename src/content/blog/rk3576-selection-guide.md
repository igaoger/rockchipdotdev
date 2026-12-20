---
title: "RK3576 Selection Guide: Specs, NPU, Video and I/O"
slug: rk3576-selection-guide
noindex: false
category: Chip Guides
author: Solutions Engineering Team
date: "2026-12-17"
updated: "2026-12-17"
readMinutes: 7
chips:
  - RK3576
excerpt: "The RK3576 in one place, checked against Rockchip's official Brief Datasheet: octa-core A72+A53 CPU, 6 TOPS* NPU with the sparsity asterisk explained, 4K@120 decode, triple display, dual Gigabit Ethernet, CAN FD and twelve UARTs — plus the cases where RK3588 or RK3566 is the better pick."
seoTitle: "RK3576 Selection Guide: Specs, NPU, Video and I/O | Rockchip Blog"
seoDescription: "RK3576 selection guide: 6 TOPS* NPU (sparsity), 4K@120 decode, triple display, dual GbE, 2× CAN FD and 12 UARTs — plus when RK3588 or RK3566 fits better."
tags:
  - RK3576
  - Guide
  - Edge AI
---

*RK3576: triple display, a 16MP ISP, dual Gigabit Ethernet, CAN FD and twelve UARTs — a 4K AI terminal and gateway platform, with a sparsity asterisk on the NPU rating.*

## The short answer

The <strong><a href="/chips/rk3576/">RK3576</a></strong> is Rockchip's high-efficiency 8 nm AIoT platform, positioned between the RK3588 flagship and the RK3566 mainstream part. Rockchip's own application list for the chip tells you where it is aimed: advertising machines, smart whiteboards, meeting bars, NVRs, HMI panels, gateways, cash registers and ARM PCs. The common thread is a 4K-class product that needs real AI inference and a rich control-side I/O set, but does not need 8K video, four displays or wide PCIe.

Select it when your brief reads like this: one to three displays up to 4K, a camera or two feeding an on-device model, dual Ethernet or CAN FD on the control side, and a bill of materials that has to stay leaner than an RK3588 design. Step up or down when it does not — the last section of this guide draws those lines explicitly. Every figure below is taken from Rockchip's official RK3576 Brief Datasheet (V1.2); where the brief is silent, we say so instead of filling the gap with reseller numbers.

### RK3576 key specs

| | |
| --- | --- |
| Process | 8 nm, high-efficiency AIoT platform |
| CPU | 4× Cortex-A72 @ up to 2.2 GHz + 4× Cortex-A53 @ up to 1.8 GHz + Cortex-M0 |
| GPU | Mali-G52 MC3 (OpenGL ES 3.2, OpenCL 2.1, Vulkan 1.2) |
| NPU | 6 TOPS* @ INT8 (*with sparsity, per official brief) |
| Memory / storage | 32-bit LPDDR4/4X/5, up to 16 GB · eMMC 5.1, UFS 2.0, SDIO 3.0 |
| Video | Decode 4K@120 (H.265/VP9/AVS2/AV1), H.264 4K@60 · Encode 4K@60 |
| Display / camera | Triple display 4K@120 + 2.5K@60 + 2K@60 · 16MP ISP, 3× MIPI CSI-2 |
| I/O | 2× GbE (RGMII), 2× CAN FD, 12× UART, 2× PCIe 2.1/SATA3 combo |
| Package / SDK | FCCSP698L 16.1 × 17.2 mm · Linux and Android |

## CPU, GPU, memory and storage

The CPU is octa-core in two clusters: four Cortex-A72 cores at up to 2.2 GHz with 1 MB of unified L2 cache, plus four Cortex-A53 cores at up to 1.8 GHz with 512 KB of L2, and a Cortex-M0 co-processor for user applications — the housekeeping and wake-up work that should not keep the main clusters awake. Graphics come from a Mali-G52 MC3 GPU with OpenGL ES 3.2, OpenCL 2.1 and Vulkan 1.2, which is a comfortable fit for 4K user interfaces, signage composition and light 3D, rather than a gaming-class part.

Memory is the specification to plan around. The interface is <strong>32-bit LPDDR4 / LPDDR4X / LPDDR5</strong>, supporting up to 16 GB — half the bus width and half the ceiling of the RK3588's 64-bit interface. For a terminal running one model, a 4K UI and a couple of video streams, that is enough, and the narrower subsystem keeps board routing and memory cost down. For large local language models or several concurrent vision pipelines, memory bandwidth — not TOPS — is usually what runs out first, and that is an RK3588 conversation. Storage options in the brief are eMMC 5.1, UFS 2.0, SDIO 3.0 and SPI flash via the SFC controller, so both soldered-down and removable-media designs are covered; the <a href="/docs/rk3576/">RK3576 docs page</a> collects the document set behind the platform.

## The NPU: reading "6 TOPS*" correctly

The RK3576 NPU is rated at <strong>6 TOPS* at INT8</strong>, and the asterisk is defined in the Brief Datasheet itself: <em>sparsity</em>. The headline assumes a sparse model, where a share of the weights are zero and the skipped operations count toward the rating. A dense model that cannot exploit sparsity will land below the headline, so never compare this figure directly against an un-asterisked 6 TOPS part — our <a href="/blog/rk3588-vs-rk3576/">RK3588 vs RK3576 comparison</a> works through exactly that trap.

The supporting details are solid: int4 / int8 / int16 / FP16 / BF16 / TF32 data types, the RKNN deployment path, and framework support listed as TensorFlow, Caffe, TFLite, PyTorch, ONNX NN and Android NN. In selection terms, treat the RK3576 as a strong single-model terminal engine — detection, recognition or classification running continuously alongside decode and display — and validate with your actual network, quantized the way you will ship it, running concurrently with your video pipeline. If the benchmark only works with the model alone on an idle board, it does not work.

## Video, triple display and camera input

This is a 4K-class part, and the brief is precise: H.265, VP9, AVS2 and AV1 decode at <strong>4K@120</strong>, H.264 decode at 4K@60, and H.264 / H.265 encode at 4K@60. There is no 8K decode in the official brief, whatever reseller listings claim — if 8K appears anywhere in your roadmap, select the RK3588 instead. Display output is triple, up to 4K@120 + 2.5K@60 + 2K@60, through an HDMI 2.1 / eDP 1.3 combo interface, a 4-lane MIPI DSI, a DisplayPort 1.4 interface combined with USB 3.0 on Type-C, plus parallel RGB and an EBC e-paper output.

Two cautions belong in every selection review. First, combo interfaces share pins: HDMI versus eDP, and DisplayPort versus USB on the Type-C port, are either/or decisions at board level, so map your three displays to physical interfaces before committing. Second, camera input is genuinely strong — a 16-megapixel ISP with HDR and 3DNR, triple 4-lane MIPI CSI-2 inputs and a 16-bit DVP interface up to 150 MHz — which makes multi-sensor terminals and meeting-bar style products natural fits without an external ISP.

## I/O: control-rich, PCIe-narrow

The high-speed side is two single-lane combo interfaces — PCIe 2.1 / SATA3, and PCIe 2.1 / SATA3 / USB 3.0 — plus <strong>two RGMII Gigabit Ethernet</strong> interfaces. That is enough for a Wi-Fi module, a SATA drive or a USB 3.0 peripheral, but each combo port does one job at a time: choosing SATA spends the PCIe lane. Products that need an NVMe SSD at full width or a wide PCIe peripheral belong on the RK3588's PCIe 3.0 x4.

Where the RK3576 pulls ahead of most parts in its class is the control side: <strong>two CAN FD buses, twelve UARTs</strong>, five SPI and ten I2C plus two I3C buses, five SAI audio interfaces with I2S / TDM / PCM modes, SPDIF in and out, and 8-channel PDM for microphone arrays. Add TrustZone, secure boot, RSA 4096 / AES 256 / SHA-512 crypto and HDCP 2.x, Linux and Android SDKs, and a compact FCCSP698L package at 16.1 × 17.2 mm, and the profile is clear: a terminal and gateway SoC that talks to machines, vehicles and peripherals as fluently as it drives screens.

### Verdict by project type

<strong>4K signage, kiosks and smart whiteboards:</strong> RK3576 — triple display, 4K@120 decode and the EBC option cover the brief from one chip; see our <a href="/solutions/commercial-digital-signage/">commercial signage solution</a> page. <strong>Meeting bars, NVRs and AI terminals:</strong> RK3576, provided the model benchmarks well in its shipping quantization. <strong>Gateways, AMR controllers and industrial HMI:</strong> RK3576 again — dual Ethernet, CAN FD and twelve UARTs are the deciding set; the <a href="/solutions/industrial-hmi-gateway/">industrial HMI and gateway</a> page sketches that design. <strong>Step up to <a href="/chips/rk3588/">RK3588</a></strong> for 8K, quad display, PCIe 3.0 x4, more than 16 GB of memory or a dense latency-critical model. <strong>Step down to <a href="/chips/rk3566/">RK3566</a></strong> for single-display HMI and media products where 1 TOPS of inference is enough and unit cost rules. Before you freeze the choice, write down displays, cameras, model size and density, memory, storage, network and serial counts, and operating system — that one-page list selects the chip more reliably than any headline spec. Send it via our <a href="/services/">services page</a> and we will spec the RK3576 option against it.

### Sources and caveats

Specifications above are taken from Rockchip's official RK3576 Brief Datasheet V1.2 (rock-chips.com), cross-checked in December 2026. Clock rates are "up to" figures; the brief does not publish power or thermal data, temperature grades or variant-by-variant differences, so size heatsinks and confirm the exact variant, package and grade against the full datasheet and TRM or your module vendor's measurements before design-in. Memory capacity, Ethernet count and which combo interfaces are exposed are carrier-board decisions, not SoC guarantees. Rockchip.dev is an independent solutions provider and is not affiliated with Rockchip Electronics.
