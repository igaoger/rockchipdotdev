---
title: "Getting Started with RK3566: Specs, NPU and First Boot"
slug: getting-started-with-rk3566
noindex: false
category: Chip Guides
author: Solutions Engineering Team
date: "2026-12-18"
updated: "2026-12-18"
readMinutes: 7
chips:
  - RK3566
image: /assets/industrial.webp
imageAlt: Rockchip RK3566 industrial computer — HMI control panel in a smart factory
excerpt: "The RK3566 in one place, checked against Rockchip's official Brief Datasheet: quad Cortex-A55, Mali-G52 2EE, a roughly 1 TOPS NPU with the 0.8 vs 1 TOPS figures explained, 4K decode, single Gigabit Ethernet — plus the first-boot checklist and when to step up to RK3568 or RK3576."
seoTitle: "Getting Started with RK3566: Specs, NPU and First Boot | Rockchip Blog"
seoDescription: "RK3566 guide checked against the official Brief Datasheet: quad Cortex-A55, Mali-G52 2EE, ~1 TOPS NPU (0.8 vs 1 explained), 4K decode and first-boot checklist."
tags:
  - RK3566
  - Guide
  - HMI
---

*RK3566: a cost-optimized quad-core Cortex-A55 platform for single-display HMI, gateways and media products, with 4K decode and light on-device inference.*

## The short answer

The <strong><a href="/chips/rk3566/">RK3566</a></strong> is Rockchip's cost-optimized mainstream platform: a 22 nm quad-core Cortex-A55 SoC with a Mali-G52 2EE GPU, a small NPU, 4K video decode and a single Gigabit Ethernet interface. It is the trimmed sibling of the RK3568 — the same CPU class and software family, a narrower interface set, and a lower bill of materials. That is why it anchors so many HMI panels, industrial gateways, media players, e-readers and single-board computers.

Start here when your brief reads like this: one display up to 4K, a Linux or Android UI, hardware video playback, light on-device inference such as detection or OCR, and unit cost that has to survive review. Step up when you need dual Ethernet, CAN, wider PCIe, multi-camera input or a serious model — the last sections draw those lines. Every figure below is taken from Rockchip's official RK3566 Brief Datasheet; where sources disagree, we say so instead of picking the flattering number.

### RK3566 key specs

| | |
| --- | --- |
| Process | 22 nm |
| CPU | 4× Cortex-A55 @ up to 1.8 GHz, 512 KB L3 cache |
| GPU | Mali-G52 2EE (OpenGL ES 3.2, OpenCL 2.0, Vulkan 1.1) |
| NPU | Up to 1 TOPS per current Rockchip material; older brief revisions list ~0.8 TOPS |
| Memory / storage | 32-bit DDR3/3L/4, LPDDR4/4X · eMMC 5.1, SD 3.0, SDIO 3.0 |
| Video | Decode 4K@60 (H.265/H.264/VP9) · Encode 1080p · 8MP ISP |
| Display / camera | HDMI 2.0a, eDP 1.3, LVDS / dual MIPI DSI, E-Ink · 4-lane MIPI CSI-2 |
| I/O | 1× GbE, USB 3.0 host, PCIe 2.1/SATA3 combo, 10× UART, 4× SPI, 6× I2C |

## CPU, GPU, memory and storage

The CPU is four Cortex-A55 cores at up to 1.8 GHz with 32 KB of L1 instruction and data cache per core and a shared 512 KB L3 cache. That is an efficiency-core design: comfortable for a browser-based HMI, a gateway stack or a signage player, not a substitute for the big-core clusters in the <a href="/chips/rk3576/">RK3576</a> or <a href="/chips/rk3588/">RK3588</a>. Graphics come from a Mali-G52 2EE GPU with OpenGL ES 3.2, OpenCL 2.0 and Vulkan 1.1 — enough for a fluid 1080p or 4K user interface and light 3D, provided your OS image actually enables the vendor graphics drivers, which is worth confirming before you commit to a board.

Memory is a 32-bit interface supporting DDR3, DDR3L, DDR4, LPDDR4 and LPDDR4X, which gives carrier and module designs real latitude: DDR3 keeps cost down for stationary products, LPDDR4X buys bandwidth and lower power for compact ones. Size RAM for your software stack, not the demo — a Chromium-based HMI and a bare Buildroot UI live in different worlds. Storage in the brief is eMMC 5.1, SD 3.0 / MMC 4.5, SDIO 3.0 for wireless modules, and SPI NOR flash; boot production units from eMMC and keep SD as the recovery and factory-flashing path. The <a href="/docs/rk3566/">RK3566 docs page</a> collects the document set behind the platform.

## The NPU: why you will see both 0.8 and 1 TOPS

Search for the RK3566 NPU rating and you will find two numbers. Current Rockchip product material and the system diagram in the official Brief Datasheet rate it at <strong>up to 1 TOPS</strong>; older datasheet revisions and board-vendor documents derived from them list <strong>approximately 0.8 TOPS</strong>. Neither figure comes with a published benchmark workload, so treat the rating as a class indicator — a small accelerator for compact models — rather than a promise about your network's frame rate.

In selection terms, plan for single lightweight models: object or person detection, image classification, OCR, face detection or a smart-camera trigger running alongside decode and display, deployed through the RKNN toolchain with int8 or int16 quantization. Validate with your actual model, quantized the way you will ship it, running concurrently with your video pipeline. If the product needs several concurrent vision pipelines or a latency-critical dense model, that is an RK3576 (6 TOPS with a sparsity asterisk, explained in our <a href="/blog/rk3576-selection-guide/">RK3576 selection guide</a>) or RK3588 conversation, not an RK3566 one.

## Video, display and camera input

The video block decodes H.265, H.264 and VP9 at <strong>4K@60</strong> and encodes at 1080p, with an 8-megapixel ISP fed by a 4-lane MIPI CSI-2 input plus a 16-bit camera interface. That covers signage playback, a single inspection or monitoring camera, and video-call-class encode; it does not cover multi-camera NVR duty or 4K recording, whatever a reseller listing implies.

Display output is generous for the class: HDMI 2.0a, eDP 1.3, single LVDS or dual MIPI DSI, and an E-Ink interface — the last of which is why the chip shows up in e-readers. The brief describes the display controller as same-source dual display, so plan on a panel plus a mirrored or secondary output rather than two independent 4K desktops. Match the interface to the panel you can actually source in volume, and validate the exact panel timings in the device tree early: panel bring-up is the most common schedule slip on first Rockchip projects.

## I/O: one Ethernet, combo high-speed ports

The interface set is where the RK3566 earns and limits its keep. You get <strong>one Gigabit Ethernet</strong> (GMAC), a USB 3.0 host port that shares its PHY with SATA 3.0, a PCIe 2.1 / SATA3 combo interface, two USB 2.0 host ports and one USB 2.0 OTG. Combo means one job at a time: choosing SATA spends the PCIe lane, and choosing USB 3.0 spends the other SATA port. The control side is solid for the class — ten UARTs, four SPI, six I2C, sixteen PWM channels and 142 GPIOs in the brief, plus I2S/TDM and PDM audio for microphone arrays.

That profile fits a gateway with one wired uplink, an HMI talking to PLCs over serial, or a media box with a SATA drive. It does not fit dual-Ethernet routing, CAN-bus vehicle or industrial control, or NVMe storage. Those are the step-up triggers: the <a href="/chips/rk3568/">RK3568</a> adds the second Ethernet, CAN and wider interface set in the same software family, while the RK3576 adds CAN FD, dual Ethernet and a much larger NPU. Decide this from your connector list before layout, not after.

## First boot: the checklist we give new teams

Start with the serial console, not the display. A UART debug header plus the vendor flashing tool tells you more in five minutes than an hour of guessing at a black screen: confirm the bootloader runs, the kernel decompresses and the root filesystem mounts. Only then bring up HDMI, storage and networking, one peripheral at a time, so each failure has exactly one new suspect.

Keep the first image stock. Every BSP tree ships a known-good reference configuration for the module or board; boot it unmodified, save the log, and treat it as your baseline — when something breaks later, the diff against that baseline is where the answer lives. Then work in this order: pinmux and device tree for your carrier peripherals, your application stack, and finally power and thermal validation under sustained load. Decide the partition layout (system, data, recovery) before the first pilot run; changing it after units ship is a support incident waiting to happen.

### RK3566 FAQ

<strong>Is the RK3566 NPU 0.8 or 1 TOPS?</strong> Both figures appear in official-derived documents: current Rockchip material says up to 1 TOPS, older brief revisions say approximately 0.8 TOPS. Plan around the lower figure and benchmark your own quantized model.

<strong>RK3566 or RK3568?</strong> Same CPU class; choose RK3568 when you need dual Gigabit Ethernet, CAN or the wider interface set, and RK3566 when a single Ethernet and the combo ports cover the design and cost rules.

<strong>Can it drive two displays?</strong> The brief describes same-source dual display across HDMI 2.0a, eDP 1.3, LVDS / MIPI DSI and E-Ink outputs — suitable for a panel plus a secondary screen, not two independent 4K desktops.

<strong>What operating systems run on it?</strong> Rockchip provides Linux and Android SDKs for the platform; the kernel and driver versions you get depend on the BSP release your module or board vendor ships, so confirm that before design-in.

### Verdict by project type

<strong>Single-display HMI, gateways and media players:</strong> RK3566 — the cost-optimized default; see our <a href="/solutions/industrial-hmi-gateway/">industrial HMI and gateway</a> page. <strong>E-readers and low-power panels:</strong> RK3566, on the strength of the E-Ink interface. <strong>Step up to <a href="/chips/rk3568/">RK3568</a></strong> for dual Ethernet, CAN or more high-speed I/O in the same family. <strong>Step up to <a href="/chips/rk3576/">RK3576</a></strong> for 4K@120, triple display, multi-camera input or a model that needs real TOPS. Before you freeze the choice, write down displays, cameras, model size, memory, storage, network and serial counts, and operating system — that one-page list selects the chip more reliably than any headline spec. Send it via our <a href="/services/">services page</a> and we will spec the RK3566 option against it.

### Sources and caveats

Specifications above are taken from Rockchip's official RK3566 Brief Datasheet (rock-chips.com), cross-checked in December 2026. Clock rates are "up to" figures; the brief does not publish power or thermal data, temperature grades or variant differences, so size heatsinks and confirm the exact variant and grade against the full datasheet and TRM or your module vendor's measurements before design-in. Memory capacity, which combo interfaces are exposed, and the OS and kernel versions are carrier-board and BSP decisions, not SoC guarantees. Rockchip.dev is an independent solutions provider and is not affiliated with Rockchip Electronics.
