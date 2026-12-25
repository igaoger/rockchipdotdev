---
title: "MPP: Rockchip Hardware Video Encode/Decode for Linux Products"
slug: mpp-guide
noindex: false
category: Developer Guides
author: Solutions Engineering Team
date: "2026-12-25"
readMinutes: 6
chips:
  - RK3588
  - RK3566
  - RK3568
excerpt: "MPP (Media Process Platform) is Rockchip's userspace library for the hardware video codec blocks — the MPI interface behind FFmpeg and GStreamer hardware acceleration on RK3588, RK3566 and RK3568."
seoTitle: "MPP Guide: Rockchip Hardware Video Codec Library (RK3588, RK3566)"
seoDescription: "What Rockchip MPP does, which chips its README lists, how the MPI packet/frame interface fits FFmpeg, GStreamer and camera pipelines, and the kernel pairing to verify before shipping."
tags:
  - RK3588
  - RK3566
  - RK3568
  - Guide
  - Video
  - Linux BSP
---

*Short answer: MPP — Media Process Platform — is the userspace library that exposes Rockchip's hardware video encoder and decoder blocks to Linux applications. If your product on [RK3588](/chips/rk3588/), [RK3566](/chips/rk3566/) or [RK3568](/chips/rk3568/) records, streams or transcodes video, MPP is almost certainly in the stack already: it is the layer that FFmpeg and GStreamer hardware-acceleration paths call, and the reason those jobs do not consume the Cortex-A cores.*

> **About this page:** a project introduction based on the public repository, with credit to the original project and author. This site is not affiliated with Rockchip, and MPP is not our work — we build on it in customer products.

## Contents

- [What the project does](#what-the-project-does)
- [Supported chips — read the README list](#supported-chips--read-the-readme-list)
- [How it fits a product pipeline](#how-it-fits-a-product-pipeline)
- [Version and kernel checks before shipping](#version-and-kernel-checks-before-shipping)
- [FAQ](#faq)
- [Sources](#sources)

## What the project does

Every Rockchip SoC with a video codec block needs a contract between applications and that hardware: feed compressed packets in, get frames out (or the reverse), with buffers that the codec, the 2D accelerator, the GPU and the NPU can all share without copies. MPP is that contract. Published by the rockchip-linux organisation, it implements the MPI (Media Process Interface) on top of a codec layer (parsers and encoder control for H.264, H.265, VP8/VP9, AV1, AVS/AVS2, JPEG and legacy formats) and a HAL that generates hardware register configurations, talking to the kernel through the vendor vcodec service or V4L2 path depending on the BSP.

The interface model will feel familiar to anyone who has used FFmpeg's codec API — the README notes the packet/frame design is learned from it: `MppPacket` and `MppFrame` are the stream I/O structures, and `MppBuffer` encapsulates the underlying allocation (Linux dma-buf, Android ion). That buffer model is the point: a decoded frame can go to RGA for scaling, to the NPU for inference and to the display or encoder without a CPU copy in between. Our [librga guide](/blog/librga-guide/) covers the 2D half of that pattern.

## Supported chips — read the README list

The repository README lists supported chipsets explicitly. For current product planning the relevant entries are RK3399, RK3562, RK3566/RK3568, RK3588, RV1109/RV1126 and RK3528/RK3528A, alongside older RK29xx–RK33xx parts. It also states MPP supports all formats the hardware supports except VC1 — codec coverage is a property of your SoC's codec block, not of the library.

Note what is not on the published list: newer parts such as RK3576 and RV1126B are not named in the README as accessed for this guide. That does not prove they cannot work — vendor SDKs often carry newer support than the public README — but it does mean you should verify against the exact SDK and kernel you will ship, rather than assuming coverage from the presence of a codec block. We apply the same rule on our Docs pages, where MPP is linked only for chips the list names.

## How it fits a product pipeline

**Camera and NVR products.** Sensor or network streams decode through MPP, frames pass to RGA for resize/format conversion and to the NPU for detection, and the encoder writes the recording stream — the CPU supervises instead of transcoding. This is the standard architecture behind multi-channel recorders on RK3566/RK3588-class silicon.

**Transcoding and media serving.** FFmpeg and GStreamer integrations sit on top of MPP (the README's framework diagram names OpenMAX, GStreamer and libva as upper layers). Our [ffmpeg-rockchip guide](/blog/ffmpeg-rockchip-guide/) describes the zero-copy FFmpeg fork built on this layer; the product effect is hardware transcode for remote playback, signage content conversion or stream redistribution at a fraction of the CPU and power cost of software codecs.

**Direct MPI integration.** Where a framework is the wrong shape — a fixed-function appliance with one pipeline — applications can call MPI directly and own the packet/frame queues. That trades framework convenience for control over buffering and latency, and it is where the test and demo code in the repository earns its keep during bring-up.

How much CPU and power this saves depends on your resolutions, stream count and codec mix — measure it on your pipeline rather than quoting a generic figure.

## Version and kernel checks before shipping

MPP is one half of a pair: the userspace library and the kernel codec driver (vendor vcodec service or V4L2) must come from compatible BSP generations. The common integration failure is a new MPP against an old kernel, or an FFmpeg build linked against a different MPP than the image ships. For a shipping product, pin three things together in your image: kernel/BSP version, MPP revision, and the FFmpeg/GStreamer build that links it — and treat any SDK update as a re-validation of that trio on real streams, including error recovery on corrupt input, not just clean files.

Licensing needs the same care: the repository carries a LICENSES directory rather than a single top-level licence statement we could summarise responsibly here, so confirm the terms that apply to the components you ship — and to the FFmpeg build above them — before production. Do not assume a licence from neighbouring Rockchip projects.

Building a camera, NVR or media product where codec load is eating your CPU budget? [Send us the project brief](/services/#brief) — SoC, stream count, codecs and resolutions, framework preference — and our Shenzhen FAE desk will scope the pipeline with you.

## FAQ

**Is MPP open source?**
The code is public in the rockchip-linux/mpp repository, with a LICENSES directory. Because there is no single summary licence we can quote accurately, check the licence files for the components you ship before production use.

**Which chips does MPP support?**
The README lists, among others, RK3399, RK3562, RK3566/RK3568, RK3588, RV1109/RV1126 and RK3528. Parts not named there — RK3576 and RV1126B among them — should be verified against your shipping SDK rather than assumed.

**Do I call MPP directly or through FFmpeg/GStreamer?**
Either. Frameworks sit on top of MPP and suit general media products; direct MPI calls suit fixed pipelines where you want control of buffering and latency. Both end at the same hardware blocks.

**What breaks most often in integration?**
Version mismatch between MPP userspace, the kernel codec driver and the FFmpeg/GStreamer build linked against them. Pin all three in your image and re-validate on real streams after any BSP update.

## Sources

- Project: rockchip-linux/mpp repository — README for supported chipsets, format coverage, MPI packet/frame model and framework layering, accessed 2026-12-25: https://github.com/rockchip-linux/mpp
- Companion pieces on this site: [ffmpeg-rockchip guide](/blog/ffmpeg-rockchip-guide/), [librga guide](/blog/librga-guide/).
