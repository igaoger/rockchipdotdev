---
title: "RK3566 Industrial Touchscreen HMI: Architecture and Implementation"
slug: linux-6-1-dts-porting-rk3566-rk3568
noindex: false
badge: RK3566 · HMI
type: Case Study
chip: RK3566
chipKey: rk3566
relatedPosts:
  - getting-started-with-rk3566
  - industrial-gateway-hmi-rk3566
relatedSolutions:
  - industrial-hmi-gateway
seoTitle: "RK3566 Industrial Touchscreen HMI Architecture | Rockchip Cases & Blog"
seoDescription: "How an RK3566 industrial touchscreen HMI is architected: LVDS/eDP/MIPI-DSI panels from 10.1 to 21.5 inches, single Gigabit Ethernet, 10 UARTs for RS485 fieldbus and a cost-optimized quad Cortex-A55."
category: Case Studies
date: "2026-12-24"
author: Solutions Engineering Team
excerpt: "How an RK3566 industrial touchscreen HMI is architected: LVDS/eDP/MIPI-DSI panels from 10.1 to 21.5 inches, single Gigabit Ethernet, 10 UARTs for RS485 fieldbus and a cost-optimized quad Cortex-A55."
chips:
  - RK3566
tags:
  - RK3566
  - Case Study
  - HMI
  - Industrial Control
  - Linux BSP
---

*Short answer: the [RK3566](/chips/rk3566/) is the cost-optimized panel computer chip — a quad Cortex-A55 at 1.8 GHz with a Mali-G52 2EE GPU, LVDS/eDP/MIPI-DSI display outputs for industrial panels, one Gigabit Ethernet MAC and 10 UARTs for serial fieldbus. An industrial touchscreen HMI in the 10.1″ to 21.5″ class needs exactly that set and little more, which is why this part, not a flagship SoC, is the usual starting point.*

> **About this page:** This is a technical solution write-up based on published manufacturer specifications for this class of design. It describes an architecture pattern, not a product we sell, and this site is not affiliated with Rockchip. Figures that are not published — touch latency with your panel, sustained brightness and backlight lifetime, operating temperature of the finished unit — are marked as to be confirmed rather than estimated.

## Contents

- [What this architecture can implement](#what-this-architecture-can-implement)
- [Reference specification](#reference-specification)
- [How the implementation works](#how-the-implementation-works)
- [Where it fits — and where it does not](#where-it-fits--and-where-it-does-not)
- [FAQ](#faq)
- [Sources](#sources)

## What this architecture can implement

An industrial HMI has a narrow, demanding job list: drive one panel and its touch layer reliably for years, talk to PLCs and instruments over serial and Ethernet, log and forward data, and survive the electrical environment of a factory floor. On RK3566 those jobs map onto the silicon as follows:

- **Panel driving across sizes.** Single LVDS, eDP 1.3, dual MIPI-DSI and HDMI 2.0a outputs cover the panel interfaces used from 10.1″ operator panels through 15.6″ and 21.5″ all-in-one units. Dual display is same-source only — a mirrored second screen, not two independent workspaces — which suits a panel plus a status display, not a dual-monitor console.
- **UI rendering with headroom to spare.** The Mali-G52 2EE (OpenGL ES 3.2, Vulkan 1.1) is well beyond what 2D HMI screens, trend curves and alarm lists need, and the 4K@60 H.265/H.264/VP9 decoder covers camera-feed tiles or training video on the same screen. Encode is 1080p, enough for screen recording or a single camera uplink.
- **Serial fieldbus as the main event.** 10× UART is the headline for this product class: RS485/RS232 transceivers on the carrier board turn them into Modbus RTU and proprietary serial links to PLCs, meters and drives, without USB-serial dongles. There is no native CAN on RK3566 — CAN or CAN FD means an external controller or a step up to a part that integrates it.
- **One network, honestly.** A single Gigabit Ethernet MAC (10/100/1000M) connects the panel to the plant network or a SCADA host. Designs that must separate machine network from plant network need two ports; that is [RK3568](/chips/rk3568/) or [RK3576](/chips/rk3576/) territory, not a USB Ethernet adapter.
- **Light on-device inference.** The NPU is rated 1 TOPS in the Brief Datasheet headline, with about 0.8 TOPS effective in some full-datasheet revisions — plan around the lower figure. That class covers simple classification or OCR-style checks at the panel, not multi-camera analytics.

## Reference specification

SoC capabilities below are the published manufacturer figures; panel, touch and carrier-board items are implementation choices, marked as such.

| Item | Detail |
| --- | --- |
| SoC | RK3566: 4× Cortex-A55 @ 1.8 GHz, 22 nm; Mali-G52 2EE @ 800 MHz |
| NPU | 1 TOPS Brief Datasheet headline; ~0.8 TOPS effective per some revisions — benchmark your model |
| Display | HDMI 2.0a, eDP 1.3, single LVDS / dual MIPI-DSI, E-Ink; dual display same-source only |
| Panel / touch | 10.1″ / 15.6″ / 21.5″ class panels and capacitive touch are carrier/product choices; interface (LVDS vs eDP vs MIPI-DSI) follows the panel |
| Video | Decode 4K@60 H.265/H.264/VP9; encode 1080p H.264/H.265; 8 MP ISP |
| Memory / storage | 32-bit DDR3/DDR3L/DDR4/LPDDR4/LPDDR4X; eMMC and SPI NOR boot arrangements are carrier choices |
| Network / I/O | 1× Gigabit Ethernet MAC only; 10× UART (RS485/RS232 via carrier transceivers); USB 3.0 Host, 2× USB 2.0 Host + USB 2.0 OTG; PCIe 2.1 / SATA 3.0 combo, mutually exclusive |
| Power | RK817-5 PMIC; wide-voltage DC input, surge/ESD protection and power-loss behaviour are carrier design items |
| Enclosure | Panel-mount or VESA housing, front-panel sealing and operating temperature are product design choices, to be confirmed on the finished unit |

## How the implementation works

**Panel and touch first.** Choose the panel before the carrier schematic: its interface decides whether you route LVDS, eDP or MIPI-DSI, its backlight decides the power stage, and its touch controller (typically I2C or USB) decides driver work in the BSP. Bring-up order that avoids pain: panel timing and backlight first, touch second, then the HMI application — a panel that lights up with wrong timings wastes more debug time than any software issue. Our [RK3566 getting-started guide](/blog/getting-started-with-rk3566/) covers first boot and the combo-interface traps.

**Serial and network partitioning.** Assign UARTs deliberately: reserve the debug console, give each RS485 segment its own UART with proper transceiver, isolation and termination on the carrier, and keep high-poll-rate Modbus loops off the UI thread. Ethernet is a single port, so decide early whether the panel lives on the machine network or the plant network; if the answer is "both, separated", change SoC instead of bolting on a second MAC.

**Software stack.** This class of product usually runs a vendor Linux BSP (or Android where the HMI framework demands it) with the application as a single supervised service: watchdog, read-only root filesystem or A/B updates, and data logging that survives power loss. Those are system-design decisions, not SoC features — but they decide whether the panel survives a factory. The [industrial HMI & gateway solution page](/solutions/industrial-hmi-gateway/) shows how we structure that side.

**Thermal and longevity.** A sealed panel-mount enclosure is a thermal design, not a box: sustained CPU/GPU load at maximum backlight in the actual housing must be measured, and skin temperature treated as to be confirmed during bring-up. Confirm the exact order code, temperature grade and lifecycle status against the official datasheet before committing a production BOM — panel products live or die on ten-year availability, not launch specs.

## Where it fits — and where it does not

**Fits:** single-panel operator HMIs, machine control panels, energy and building-automation terminals, and data-logging gateways with a local screen — anywhere one display, one Ethernet port and a bank of serial links define the product. The [RK3576 industrial edge controller](/blog/industrial-gateway-hmi-rk3566/) write-up covers the headless, I/O-heavy sibling design.

**Does not fit:** dual independent displays, dual Ethernet separation, native CAN FD, 4K encode or serious multi-camera AI. Each of those is a reason to step up to [RK3576](/chips/rk3576/) or [RK3588](/chips/rk3588/) rather than work around the RK3566. At the other end, a text-only terminal with no graphics needs far less silicon.

Planning an industrial HMI on RK3566? [Send us the project brief](/services/#brief) — panel size and interface, touch type, serial/Ethernet/CAN requirements, OS and HMI framework, enclosure and temperature target — and our Shenzhen FAE desk will scope the design with you.

## FAQ

**What panel sizes and interfaces does the RK3566 drive?**
HDMI 2.0a, eDP 1.3, single LVDS or dual MIPI-DSI, plus E-Ink. That covers the 10.1″ to 21.5″ industrial panel class; the exact resolution and timing come from your panel's datasheet, and dual display is same-source (mirrored), not independent.

**Does it have CAN or dual Ethernet for machine networks?**
No native CAN, and a single Gigabit Ethernet MAC only. RS485/RS232 come from the 10 UARTs via carrier transceivers. If the design needs CAN FD or two separated Ethernet ports, choose RK3568 or RK3576 instead of adding adapters.

**Is the NPU 0.8 or 1 TOPS?**
Both figures appear in official-derived documents: the Brief Datasheet headline says 1 TOPS, some full-datasheet revisions list about 0.8 TOPS effective. Plan around the lower figure and benchmark your quantized model on hardware.

**Linux or Android for the HMI application?**
Either runs on this silicon; the choice follows your HMI framework, update strategy and how the panel must behave after power loss. Decide before carrier design, because storage layout and recovery design differ.

## Sources

- Chip specifications: manufacturer Brief Datasheet for RK3566 (rock-chips.com), cross-checked against our [RK3566 chip page](/chips/rk3566/) and [datasheets index](/docs/datasheets/). Panel sizes describe the product class this architecture targets; specific panel, touch and temperature figures depend on the components chosen and are flagged rather than asserted.
