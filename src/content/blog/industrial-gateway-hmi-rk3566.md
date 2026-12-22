---
title: "RK3576 Industrial Edge Controller: Architecture and Implementation"
slug: industrial-gateway-hmi-rk3566
noindex: false
badge: RK3576 · Industrial
type: Case Study
chip: RK3576
chipKey: rk3576
relatedPosts:
  - rk3576-selection-guide
  - rknn-toolkit2-guide
relatedSolutions:
  - industrial-hmi-gateway
  - edge-ai-compute-box
seoTitle: "RK3576 Industrial Edge Controller Architecture | Rockchip Cases & Blog"
seoDescription: "How an RK3576 industrial edge controller is architected: dual GbE, 2x CAN FD, 12x UART for RS485, isolated DI/DO, 6 TOPS* NPU and triple display from one SoC."
category: Case Studies
date: "2026-12-22"
author: Solutions Engineering Team
excerpt: "How an RK3576 industrial edge controller is architected: dual GbE, 2x CAN FD, 12x UART for RS485, isolated DI/DO, 6 TOPS* NPU and triple display from one SoC."
chips:
  - RK3576
tags:
  - RK3576
  - Case Study
  - Industrial Control
  - Edge AI
---

*Short answer: the [RK3576](/chips/rk3576/) is a strong fit for an industrial edge controller that has to talk to machines and think locally at the same time. Dual Gigabit Ethernet, 2× CAN FD and 12× UART cover the control-side wiring, the 6 TOPS\* NPU runs vision or anomaly models on the box, and triple display drives the local HMI — without stepping up to a flagship SoC whose 8K video and wide PCIe the product would never use.*

> **About this page:** This is a technical solution write-up based on published manufacturer specifications for this class of design. It describes an architecture pattern, not a product we sell, and this site is not affiliated with Rockchip. Figures that are not published — sustained inference throughput, thermal behaviour in a sealed enclosure, temperature grade per ordering variant — are marked as to be confirmed rather than estimated.

## Contents

- [What this architecture can implement](#what-this-architecture-can-implement)
- [Reference specification](#reference-specification)
- [How the implementation works](#how-the-implementation-works)
- [Where it fits — and where it does not](#where-it-fits--and-where-it-does-not)
- [FAQ](#faq)
- [Sources](#sources)

## What this architecture can implement

An edge controller in a factory, energy cabinet or building-automation panel typically has four jobs at once: poll field devices, run local logic and inference, present an operator interface, and report upstream. On RK3576 those jobs map onto the silicon directly:

- **Fieldbus and serial polling.** 2× CAN FD controllers handle machine and vehicle-style buses natively; 12× UARTs, each paired with an RS485 transceiver on the carrier board, give a generous count of Modbus RTU or proprietary serial ports without USB-serial bridges.
- **Network segmentation.** Dual RGMII Gigabit Ethernet lets one port face the machine network and the other the plant or cloud uplink, so the controller can act as a protocol gateway and firewall boundary in one box.
- **Local inference.** The NPU is rated 6 TOPS at INT8 with sparsity (the asterisk matters — see the FAQ). That class of compute covers defect inspection from a line camera, meter reading, or vibration anomaly models, keeping raw data on site.
- **Operator interface.** Triple display (4K@120 + 2.5K@60 + 2K@60) drives a panel HMI plus a status screen, while the 16 MP ISP with triple MIPI CSI-2 inputs accepts inspection cameras directly.
- **Deterministic side tasks.** The Cortex-M0 at 400 MHz can own watchdog, power sequencing and simple interlock logic while Linux handles the application layer.

## Reference specification

SoC capabilities below are the published manufacturer figures; carrier-board items are implementation choices, marked as such.

| Item | Detail |
| --- | --- |
| SoC | RK3576, 8 nm (2nd generation): 4× Cortex-A72 up to 2.2 GHz + 4× Cortex-A53 up to 1.8 GHz + Cortex-M0 @ 400 MHz |
| GPU / NPU | Mali-G52 MC3; NPU 6 TOPS\* @ INT8 (\*with sparsity), INT4/INT8/INT16/FP16/BF16/TF32 |
| Memory / storage | 32-bit LPDDR4/4X/5 up to 16 GB; eMMC 5.1, UFS 2.0 |
| Ethernet | 2× RGMII Gigabit Ethernet (1 GbE, not 2.5 GbE) |
| Fieldbus | 2× CAN FD native; RS485 via UART + transceiver (carrier design) |
| Serial | 12× UART |
| Digital I/O | Isolated DI/DO via GPIO + optocouplers/relays (carrier design) |
| Expansion | 2× PCIe 2.1 / SATA 3.0 combo (1 lane each, mutually exclusive), USB 3.0 |
| Camera / ISP | 16 MP ISP, HDR, 3DNR, triple MIPI CSI-2 + DVP |
| Display | Triple display: HDMI 2.1 / eDP 1.3 combo, DP 1.4 via Type-C, MIPI DSI 4-lane |
| Video | Decode 4K@120 H.265/VP9/AVS2/AV1 (H.264 decode 4K@60); encode 4K@60 H.264/H.265 |
| Package | FCCSP698L, 16.1×17.2 mm, 0.6 mm pitch; PMIC RK806-1 |

## How the implementation works

**Carrier board.** The SoC provides controllers, not connectors: each RS485 port needs a transceiver with surge and ESD protection sized for the installation, CAN FD needs its transceiver and termination strategy, and DI/DO channels need isolation so a wiring fault on the factory floor cannot reach the SoC rails. Wide-voltage DC input with reverse-polarity and transient protection is the other half of the carrier design; the exact input range and temperature grade are product decisions to be confirmed against the ordering variant, not SoC headline figures.

**Combo-port planning.** The two PCIe 2.1 / SATA 3.0 combo ports are mutually exclusive per lane: a lane wired for a PCIe Wi-Fi/5G module cannot also carry a SATA SSD. Decide the expansion story — cellular uplink, local storage, or one of each — before layout, because it cannot be changed in software afterwards.

**Software stack.** Linux on the vendor BSP gives the CAN (SocketCAN), serial, GPIO and watchdog drivers; models are converted and quantized with [RKNN-Toolkit2](/blog/rknn-toolkit2-guide/) and run through the RKNN runtime. The HMI can be a native Qt/Flutter-style application or a local web UI served to the panel — triple display means the operator screen and a maintenance screen do not have to share one framebuffer.

**Thermal design.** A sealed, fanless enclosure is the usual requirement, and it is also where headline TOPS stop being the deciding number: sustained inference plus dual-network traffic in a closed box must be measured on the actual enclosure. Treat sustained throughput and skin temperature as to be confirmed during bring-up, and size the heatsink path to the enclosure wall from the start.

## Where it fits — and where it does not

**Fits:** machine controllers with CAN FD + multiple RS485 segments, energy and building gateways that segment two networks, inspection stations combining a camera, local inference and an HMI, and AMR/robot controllers that need rich I/O more than flagship graphics.

**Does not fit:** designs needing 8K decode, four displays, more than 16 GB of RAM, a 64-bit memory bus, or wide PCIe for NVMe arrays — that is [RK3588](/chips/rk3588/) territory. At the other end, a gateway with one Ethernet port, no camera and no inference is over-served here; the [RK3566](/chips/rk3566/) class covers it at lower cost. Our [RK3576 selection guide](/blog/rk3576-selection-guide/) walks through both step-up and step-down cases.

Planning an industrial controller or gateway on RK3576? [Send us the project brief](/services/#brief) — fieldbus count, network topology, camera and model requirements, enclosure constraints — and our Shenzhen FAE desk will scope the carrier design with you.

## FAQ

**Is the RK3576 NPU really 6 TOPS?**
The manufacturer Brief Datasheet rates it 6 TOPS at INT8 with sparsity, written 6 TOPS\*. Sparse ratings assume a pruned model, so dense-model throughput will be lower. Benchmark your actual network, quantized the way you will ship it.

**How many RS485 ports can it drive?**
The SoC provides 12× UART; each RS485 port consumes one UART plus a transceiver on the carrier. The practical port count is set by connector space, isolation design and how many UARTs remain after console, Bluetooth/Wi-Fi modules and other serial peripherals — a carrier-level decision, not a silicon limit you will hit first.

**Can it replace a PLC?**
For gateway, HMI, data-logging and soft-logic roles, yes — that is the architecture described here. Hard real-time, safety-rated control is a different certification conversation; keep safety interlocks in rated hardware and let the RK3576 supervise, log and infer.

**Does it support wide-temperature operation?**
A J variant running up to 1.6 GHz exists; the exact temperature grade depends on the ordering variant and the carrier component selection. Confirm the grade for your variant before committing the enclosure and component list — do not assume a range from reseller listings.

## Sources

- Chip specifications: manufacturer Brief Datasheet for RK3576, via our [datasheets index](/docs/datasheets/) and the [RK3576 chip page](/chips/rk3576/).
- NPU toolchain: official RKNN-Toolkit2 repository, introduced in our [RKNN-Toolkit2 guide](/blog/rknn-toolkit2-guide/).
