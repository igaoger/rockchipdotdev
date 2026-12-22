---
title: "ffmpeg-rockchip: Hardware Transcoding on RK3588 with MPP and RGA"
slug: ffmpeg-rockchip-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-22"
readMinutes: 6
chips:
  - RK3588
excerpt: "ffmpeg-rockchip is a community FFmpeg fork that wires Rockchip MPP hardware codecs and RGA 2D acceleration into FFmpeg with asynchronous, zero-copy DMA pipelines — the practical route to low-CPU transcoding on RK3588."
seoTitle: "ffmpeg-rockchip Guide: MPP + RGA Hardware Transcoding on RK3588"
seoDescription: "What the ffmpeg-rockchip fork does, which chips it targets, how its MPP decoders/encoders and RGA filters work, and the kernel and license conditions for commercial use."
tags:
  - RK3588
  - Guide
  - Hardware Video
  - MPP
---

*Short answer: ffmpeg-rockchip is a community-maintained FFmpeg fork that connects Rockchip's MPP (Media Process Platform) hardware codecs and RGA 2D accelerator to FFmpeg's command line and libraries, with asynchronous encoding and zero-copy DMA between stages. On an [RK3588](/chips/rk3588/) product — NAS, media server, multi-channel recorder, signage player — it is the difference between transcoding on the video hardware and burning all eight CPU cores on software codecs.*

> **About this page:** a project introduction based on the public repository, with credit to the original project and author. This site is not affiliated with Rockchip, and the project is not our work — we integrate it into customer products. The repository itself states it is an unofficial fork, not affiliated with the chip manufacturer.

## Contents

- [What the project does](#what-the-project-does)
- [Supported chips and prerequisites](#supported-chips-and-prerequisites)
- [How the pipeline works](#how-the-pipeline-works)
- [What it means for your product](#what-it-means-for-your-product)
- [FAQ](#faq)
- [Sources](#sources)

## What the project does

Stock FFmpeg has no Rockchip hardware codec support, so products either call MPP directly through its own API or fall back to software decode/encode. This fork closes that gap inside FFmpeg itself:

- **MPP decoders** for H.264, HEVC, VP9, AV1, H.263, MJPEG, MPEG-1/2/4 and VP8, with AFBC (Arm Frame Buffer Compression) output and IEP de-interlacing where the silicon provides it.
- **MPP encoders** for H.264, HEVC and MJPEG, with asynchronous (frame-parallel) encoding that can consume AFBC input directly.
- **RGA filters** — `scale_rkrga` for scaling and format conversion, `vpp_rkrga` for scale/crop/transpose, and `overlay_rkrga` for compositing two images — all asynchronous with AFBC in and out.
- **Zero-copy DMA** between decode, filter and encode stages, so frames stay in hardware buffers instead of round-tripping through CPU memory.

The README quotes decode/encode ceilings up to 8K-class resolutions for the flagship silicon, and in the same breath tells you to check the maximum resolution and frame rate for your specific chip in its datasheet/TRM. Take that seriously: 8K is a platform ceiling, not a promise for every SoC or every codec profile.

## Supported chips and prerequisites

| Item | Detail |
| --- | --- |
| Project | ffmpeg-rockchip (nyanmisaka/ffmpeg-rockchip) |
| Author | nyanmisaka (GitHub) |
| Typical target platform | RK3588 / RK3588S devices; other MPP+RGA platforms are not enumerated chip-by-chip in the README |
| Kernel | Rockchip BSP/vendor kernel required; tested versions are 5.10 and 6.1 — mainline kernels are not in the declared support set |
| Device nodes | Runtime user needs access to `/dev/dri`, `/dev/dma_heap`, `/dev/rga`, `/dev/mpp_service` (older kernels/SoCs also use compatibility nodes such as `/dev/iep`, `/dev/vpu_service`) |
| License | FFmpeg core is LGPL with optional GPL components; this fork's MPP/RGA parts require `--enable-version3`, i.e. LGPLv3 terms — the effective license depends on your build options |
| Known gap | MPP VP8 encoding is still on the project's todo list |

Two practical consequences follow. First, your BSP kernel version is part of the product decision: a design that must run a mainline kernel cannot assume this pipeline. Second, per-chip validation is on you for anything beyond the RK3588 class — the repository does not publish a verified chip list, so treat RK3566/RK3576-class use as "test on your board first", not as documented support.

## How the pipeline works

A transcode job stays on hardware end to end: the MPP decoder produces AFBC-compressed frames in DMA buffers, an RGA filter scales or converts them without a CPU copy, and the asynchronous MPP encoder consumes them frame-parallel. Because each stage is asynchronous, decode, filtering and encode overlap instead of serialising on one thread, which is what makes multi-stream recording or simultaneous playback-plus-transcode realistic on one SoC.

For product software this matters in two ways. Your application keeps using FFmpeg's familiar CLI, filter graph and library APIs — existing media pipelines, thumbnailers and streaming code carry over — while the heavy lifting moves to the VPU and RGA. And CPU headroom comes back for the application layer: inference, networking, UI.

## What it means for your product

- **NAS and media servers** can transcode for remote playback without a discrete GPU or x86-class CPU.
- **Recorders and edge video boxes** can decode several camera streams, scale for analytics or sub-streams, and re-encode, while the NPU runs detection — see also our [Frigate RKNN NVR guide](/blog/frigate-rknn-nvr-guide/) for the detection side of that architecture.
- **Signage and kiosk players** get hardware decode for 4K/8K-class content with CPU left over for the application.

Before shipping, budget for the unglamorous parts: pinning the BSP kernel version, granting device-node permissions in your image (not running everything as root), and auditing the license of your exact FFmpeg build configuration. Codec patent licensing is a separate question the repository does not cover; assess it for your markets like you would for any hardware codec product.

Want a transcoding pipeline scoped for your RK3588 product — stream count, codecs, resolution, concurrent inference? [Send us the project brief](/services/#brief) and our Shenzhen FAE desk will work through the numbers with you.

## FAQ

**Is ffmpeg-rockchip official?**
No. It is a community fork by nyanmisaka, and the README says so explicitly. The underlying MPP and RGA drivers are the manufacturer's; the FFmpeg integration is the community project's work.

**Can I use it in a commercial product?**
The code is usable commercially under its license terms, but the effective terms depend on how you build FFmpeg: the MPP/RGA components require LGPLv3 (`--enable-version3`), and enabling GPL components changes the obligations again. Audit your exact build against the repository's LICENSE file before shipping.

**Does it work on RK3576 or RK3566?**
The README names RK3588/RK3588S as the typical target and otherwise says "platforms supporting MPP and RGA" without a per-chip list. Those chips have MPP/RGA hardware, but documented support is not the same as tested support — validate codec profiles, resolutions and sustained throughput on your board.

**What kernel do I need?**
A Rockchip BSP/vendor kernel — 5.10 and 6.1 are the tested versions. If your product roadmap requires a mainline kernel, plan the video pipeline around that constraint first.

## Sources

- Project repository: [nyanmisaka/ffmpeg-rockchip](https://github.com/nyanmisaka/ffmpeg-rockchip) — feature list, prerequisites and license notes as published there (accessed December 2026).
- Chip specifications: manufacturer Brief Datasheets via our [datasheets index](/docs/datasheets/).
