---
title: "Frigate on Rockchip: Local NVR with RKNN Object Detection"
slug: frigate-rknn-nvr-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-22"
readMinutes: 6
chips:
  - RK3588
  - RK3576
  - RK3566
excerpt: "Frigate is a local-first NVR with real-time AI object detection; its community-supported RKNN detector runs detection on the Rockchip NPU of RK3562, RK3566, RK3568, RK3576 and RK3588 boards."
seoTitle: "Frigate RKNN Guide: NPU Object Detection NVR on RK3588 & RK3576"
seoDescription: "How Frigate's RKNN detector uses the Rockchip NPU for local NVR object detection, which chips are supported, kernel and container prerequisites, and license/trademark limits."
tags:
  - RK3588
  - RK3576
  - RK3566
  - Guide
  - Edge AI
  - NVR
---

*Short answer: Frigate is a local-first network video recorder that runs real-time AI object detection on your own hardware instead of a cloud service. Its RKNN detector — community-supported, built on Rockchip's RKNN-Toolkit2 — puts that detection on the NPU of [RK3566](/chips/rk3566/), [RK3576](/chips/rk3576/) and [RK3588](/chips/rk3588/) class boards, which makes a fanless edge NVR with person/vehicle detection a realistic single-SoC product.*

> **About this page:** a project introduction based on the public repository and its documentation, with credit to the original project and author. This site is not affiliated with Rockchip, and Frigate is not our work — we integrate it into customer products.

## Contents

- [What the project does](#what-the-project-does)
- [Supported chips and prerequisites](#supported-chips-and-prerequisites)
- [How the detection pipeline works](#how-the-detection-pipeline-works)
- [What it means for your product](#what-it-means-for-your-product)
- [FAQ](#faq)
- [Sources](#sources)

## What the project does

Frigate records IP camera streams locally and runs object detection — people, vehicles, animals and more — in real time on the same box. The design choices that matter for an embedded product:

- **Motion-gated detection.** Detection only runs when and where motion is present, so the NPU is not burning power on empty frames.
- **Local inference, local recordings.** Video and events stay on the device; retention can be tied to detected objects instead of recording everything forever.
- **Integration surface.** MQTT events, RTSP restreaming and WebRTC/MSE low-latency live view cover the usual smart-building and home-automation integrations; it was designed to pair with Home Assistant.
- **24/7 recording** alongside event clips, so it behaves as a real NVR, not only a detection demo.

## Supported chips and prerequisites

| Item | Detail |
| --- | --- |
| Project | Frigate (blakeblackshear/frigate) |
| Author | blakeblackshear; copyright and trademark held by Frigate, Inc. |
| RKNN detector chips (documented) | RK3562, RK3566, RK3568, RK3576, RK3588 — note RK3588S is not in the documented list |
| Support level | Community Supported (detector and the `stable-rk` container image) |
| RKNN basis | RKNN-Toolkit2 v2.3.2 |
| Kernel | Rockchip BSP kernel 5.10 or 6.1 (the `-rockchip` suffix matters), with rkvdec2 and rknpu drivers; RKNPU driver v0.9.2 or newer |
| Container | `-rk` suffixed image (e.g. `stable-rk`); access to `/dev/dri`, `/dev/dma_heap`, `/dev/rga`, `/dev/mpp_service`, `/sys` mounted read-only |
| License | MIT for source, config and docs; the Frigate name and logo are trademarks, not covered by the MIT grant |

The prerequisites deserve emphasis because they shape the product image: a BSP kernel (not mainline), the right driver versions, and a container with hardware device access. The documentation suggests starting privileged during bring-up and narrowing permissions afterwards — for a shipped product that narrowing step, plus a security review of what the container can reach, is not optional.

## How the detection pipeline works

Camera streams come in over RTSP; hardware decode (via the Rockchip video blocks) feeds frames to motion detection, and only motion regions go to the RKNN detector on the NPU. Bundled models include YOLO-NAS and YOLOv9-family variants plus YOLOX nano/tiny builds; the documentation publishes inference times on RK3588 (using its three NPU cores) in the roughly 14–45 ms range depending on model — useful for sizing channel count, provided you re-measure with your cameras, resolution and frame rate.

You can supply your own `.rknn` model, converted from ONNX with [RKNN-Toolkit2](/blog/rknn-toolkit2-guide/) on an x86 workstation, but only supported model families have the post-processing wired up — a custom architecture may need code, not just conversion. Multiple RKNN detectors can be defined when NPU capacity allows; mixing detector types for object detection is not supported. With no custom model, the first start downloads a default model, after which the system can run fully offline — plan factory provisioning accordingly if your product must never phone home.

## What it means for your product

Frigate turns "AI NVR" from a cloud subscription into a box you sell: cameras on the LAN, detection on the NPU, events over MQTT into whatever the customer already runs. Chip choice follows channel count and model size — RK3566-class for a few cameras with a small model, RK3576 for more headroom and dual-network segmentation, RK3588 when channel count, recording bandwidth and concurrent services grow. Pair it with hardware transcoding (see our [ffmpeg-rockchip guide](/blog/ffmpeg-rockchip-guide/)) if the product also re-encodes sub-streams or remote-playback renditions.

Two commercial caveats. The MIT license permits commercial use of the code with attribution, but the Frigate name and logo are trademarks — your product cannot be branded or marketed as Frigate. And bundled model weights, the RKNN runtime and other third-party components carry their own licenses; a component-level license audit belongs on the ship checklist.

Scoping an edge NVR — camera count, retention, detection classes, enclosure? [Send us the project brief](/services/#brief) and our Shenzhen FAE desk will size the SoC and storage with you.

## FAQ

**Which Rockchip chips does the RKNN detector support?**
The documentation lists RK3562, RK3566, RK3568, RK3576 and RK3588. RK3588S is not in the list — do not assume it behaves identically to RK3588 without testing.

**Is Rockchip support official?**
It is labelled Community Supported in the documentation, including the `stable-rk` image. It works and is maintained by the community, but it is not in the officially supported detector tier — factor that into your maintenance plan.

**Can I ship it in a commercial product?**
The source is MIT-licensed, so commercial use is permitted with the copyright notice retained. You may not use the Frigate name or logo as your product branding, and bundled models/runtimes need their own license check.

**Does it need internet access?**
Not for operation: detection and recording are local. A first start without a custom model downloads a default model, so provision the model in your factory image if the deployed product must be offline from day one.

## Sources

- Project repository: [blakeblackshear/frigate](https://github.com/blakeblackshear/frigate) and detector documentation at [docs.frigate.video](https://docs.frigate.video/configuration/object_detectors/) — supported chips, prerequisites and license as published there (accessed December 2026).
- Chip specifications: manufacturer Brief Datasheets via our [datasheets index](/docs/datasheets/).
