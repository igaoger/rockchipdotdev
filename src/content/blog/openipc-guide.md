---
title: "OpenIPC on Rockchip RV1106 & RV1126: Community Camera Firmware, Honestly Assessed"
slug: openipc-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-26"
readMinutes: 6
chips:
  - RV1106
  - RV1126
  - RV1103
  - RV1109
excerpt: "OpenIPC is community firmware for IP cameras with the Majestic streamer at its core. On Rockchip it covers RV1103, RV1106, RV1109 and RV1126 — expert-only installs, and a commercial licence question to settle before shipping."
seoTitle: "OpenIPC Guide: Rockchip RV1106 / RV1126 Camera Firmware"
seoDescription: "What OpenIPC does, which Rockchip SoCs its supported-hardware list actually covers (RV1103, RV1106, RV1109, RV1126), Majestic streamer features, and the licence and maturity checks before a commercial camera design."
tags:
  - RV1106
  - RV1126
  - Guide
  - IPC
  - ISP
  - Linux BSP
---

*Short answer: OpenIPC is open community firmware for IP cameras — a Buildroot-based system built around the Majestic streamer — that gives a camera standard RTSP, ONVIF, HLS and web interfaces without a vendor cloud. On Rockchip silicon its supported-hardware list covers exactly four SoCs today: [RV1103](/chips/rv1103/), [RV1106](/chips/rv1106/), [RV1109](/chips/rv1109/) and [RV1126](/chips/rv1126/), all marked experts-only with manual installation. It is a credible prototyping and small-batch stack for those chips, but two things must be settled before a commercial product: the Majestic streamer's commercial licence, and whether WIP/MVP-stage support fits your maintenance plan.*

> **About this page:** a project introduction based on the public project pages and repository, with credit to the original project and community. This site is not affiliated with Rockchip, and OpenIPC is not our work — we assess it as one option in customer camera designs.

## Contents

- [What the project does](#what-the-project-does)
- [Supported Rockchip chips — read the list literally](#supported-rockchip-chips--read-the-list-literally)
- [How it fits a camera product](#how-it-fits-a-camera-product)
- [Licence and maturity checks before shipping](#licence-and-maturity-checks-before-shipping)
- [FAQ](#faq)
- [Sources](#sources)

## What the project does

OpenIPC describes itself as open firmware and tools for IP cameras, FPV drones and robots, independent of any vendor cloud; the project says it has been building openly since 2019 across 140+ repositories. The camera firmware (`OpenIPC/firmware`, MIT-licensed) is a Buildroot-based operating system. At its centre sits **Majestic**, the streaming application configured through `/etc/majestic.yaml`, with `majestic-webui` providing the camera web interface and `ipctool` identifying the SoC, sensor and flash chip and backing up stock firmware.

Majestic's feature set, subject to SoC capability, covers what most camera products need on day one: H.264/H.265 on two channels, MJPEG and snapshots, RTSP, HLS, MP4 recording, ONVIF/WS-Discovery, motion detection, night mode, a web interface and an HTTP API; the Lite and Ultimate editions add WebRTC and RTMP/RTMPS push. For the Rockchip families here the wiki is specific: RV1103/RV1106 and RV1126/RV1109 are Ultimate-only, with no Lite build.

## Supported Rockchip chips — read the list literally

OpenIPC's supported-hardware list (checked 2026-12-26) counts four Rockchip chips installable today:

| SoC | Stage on the list | Install path |
| --- | --- | --- |
| RV1109 | Work in progress | Experts only, manual, from the camera's own bootloader |
| RV1126 | Work in progress | Experts only, manual installation |
| RV1103 | Minimum viable product | Experts only, manual installation |
| RV1106 | Minimum viable product | Experts only, manual installation |

Two literal-reading warnings. First, **RV1103B** appears on the list only as "not yet / not available — in progress", so it is not supported today. Second, newer Rockchip vision and AIoT parts — [RV1126B](/chips/rv1126b/), RK3566, RK3576, RK3588 — are **not** on this camera-firmware list; mentions of those chips elsewhere in the project (for example edge-AI measurements) do not amount to OpenIPC camera firmware for them. If your design targets RV1126B's 3 TOPS NPU and AI-ISP, plan on the vendor SDK path instead — see our [RV1126B AI IP camera architecture](/blog/wide-temp-carrier-board-design/) write-up.

There is also a bootloader caveat on RV1106: OpenIPC publishes firmware but not a bootloader for it, so installation keeps the camera's own bootloader and flashes kernel and root filesystem from there. Exact SoC, sensor, board and flash layout must be validated on your target hardware, and the project itself instructs users to save the stock firmware first, since settings and drivers may be needed for restoration or research.

## How it fits a camera product

The honest fit is narrow but real. For a design already committed to RV1103, RV1106, RV1109 or RV1126 — a cost-optimized camera, an FPV or robotics vision module, a small-batch industrial camera — OpenIPC can replace months of camera-application development: streaming protocols, ONVIF discovery, web UI and recording arrive as a maintained whole instead of a from-scratch stack on top of the vendor SDK. That is exactly the layer where small teams usually underestimate effort.

What it does not replace is the hardware and BSP work underneath: sensor selection and ISP tuning for your lens and lighting, board design around flash and Ethernet/PoE, thermal design, and production flashing and test. Nor is it a drop-in production BSP for every Rockchip camera SoC — the experts-only, manual-install status on all four Rockchip entries is the project telling you the support level in plain language. Budget engineering time for bring-up on your exact board, and a fallback plan if a sensor or peripheral you need is not yet covered.

## Licence and maturity checks before shipping

This is the section to read twice. The firmware repository is MIT-licensed, but **Majestic — the core streamer — is distributed as a binary under its own EULA**, not as MIT open source. That EULA allows free personal/noncommercial use and a 30-day evaluation, but commercial redistribution, pre-flashing devices for sale, bundling in a commercial product or continued commercial use requires a separate written commercial licence; it also prohibits military purposes outright. "Fully open source and free to ship commercially" is therefore not a sentence you can put in a product plan without qualification — get the commercial licence terms in writing first, and factor them into unit economics.

Maturity is the second check. WIP and MVP stages with experts-only installation mean you are adopting a community-paced support model: fixes land when contributors land them, and the project offers paid commercial support separately from free community support. For a product with a multi-year lifecycle, decide explicitly who owns kernel and streamer updates, security patches and sensor-driver maintenance — your team, a support contract, or nobody (in which case, reconsider).

If those two checks pass, OpenIPC on RV1106/RV1126-class silicon is a legitimate shortcut to a standards-based camera. If they do not, the vendor SDK route costs more engineering up front and buys you a support and licensing story you control. Either way, the decision belongs in the architecture phase, not after the board is spun.

Planning a Rockchip camera or vision product? Send the target SoC, sensor, interfaces and volume through our [Shenzhen FAE desk](/services/#brief) and we will review the firmware path — community stack or vendor SDK — against your licensing and lifecycle constraints.

## FAQ

### Does OpenIPC support the RV1126B?

Not as camera firmware today. The supported-hardware list covers RV1103, RV1106, RV1109 and RV1126 on Rockchip; RV1126B is not among them. For RV1126B designs, plan on the vendor SDK and RKNN toolchain.

### Is OpenIPC free to use in a commercial camera?

The firmware repository is MIT-licensed, but the Majestic streamer binary is under an EULA that requires a separate written commercial licence for pre-flashing devices for sale or bundling in a commercial product. Settle that licence before committing a product to the stack.

### Can OpenIPC replace the vendor SDK entirely?

For the application layer — streaming, ONVIF, web UI, recording — on its four supported Rockchip SoCs, largely yes. Sensor/ISP tuning, board bring-up, production flashing and long-term maintenance remain yours, and support is experts-only at WIP/MVP stage.

### Which Rockchip chip should a new OpenIPC-based design pick?

Between the listed parts, RV1126 is the higher-end camera SoC and RV1106 the cost-optimized one; both are manual-install, experts-only targets. Validate your exact sensor and board early, and keep the stock firmware backup the project recommends.

## Sources

- OpenIPC project site and supported-hardware list: openipc.org and openipc.org/supported-hardware/full-list (checked 2026-12-26)
- OpenIPC firmware repository (Buildroot-based, MIT): github.com/OpenIPC/firmware
- Majestic streamer documentation: github.com/OpenIPC/wiki (majestic-streamer)
- Majestic EULA (binary licence terms): github.com/OpenIPC/firmware — general/package/majestic overlay
- RV1106 installation notes: openipc.org/cameras/vendors/rockchip/socs/rv1106

*Independent design house — not affiliated with Rockchip Electronics Co., Ltd. OpenIPC and Majestic are projects of the OpenIPC community; support stages and licence terms above reflect the project's public pages as checked on 2026-12-26 and should be re-verified before design-in.*
