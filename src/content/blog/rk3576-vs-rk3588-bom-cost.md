---
title: "RK3588 NAS: Architecture and Implementation"
slug: rk3576-vs-rk3588-bom-cost
noindex: false
badge: RK3588 · NAS
type: Case Study
chip: RK3588
chipKey: rk3588
relatedPosts:
  - rk3588-vs-rk3576
  - ffmpeg-rockchip-guide
relatedSolutions:
  - edge-ai-compute-box
seoTitle: "RK3588 NAS Architecture: 4× NVMe, SATA & Dual GbE | Rockchip Cases & Blog"
seoDescription: "How an RK3588 NAS is architected: PCIe 3.0 x4 split into four NVMe lanes, three PCIe 2.1/SATA 3.0 combo ports, dual Gigabit Ethernet, up to 32 GB RAM and 8K media transcoding."
category: Case Studies
date: "2026-12-25"
author: Solutions Engineering Team
excerpt: "How an RK3588 NAS is architected: PCIe 3.0 x4 split into four NVMe lanes, three PCIe 2.1/SATA 3.0 combo ports, dual Gigabit Ethernet, up to 32 GB RAM and 8K media transcoding."
chips:
  - RK3588
tags:
  - RK3588
  - Case Study
  - NAS
  - Storage
  - Linux BSP
---

*Short answer: the [RK3588](/chips/rk3588/) is the natural NAS chip in this lineup because of one interface — PCIe 3.0 x4 that can be split 1×4, 2×2 or 4×1. Split four ways it gives four NVMe slots at one lane each; kept whole it gives one fast NVMe drive. Add three PCIe 2.1 / SATA 3.0 combo ports for spinning disks, dual Gigabit Ethernet, up to 32 GB of LPDDR5 and hardware 8K decode/encode, and a compact all-flash or hybrid home/office NAS falls out of the silicon with little added logic.*

> **About this page:** This is a technical solution write-up based on published manufacturer specifications for this class of design. It describes an architecture pattern, not a product we sell, and this site is not affiliated with Rockchip. Figures that are not published — sustained transfer rates with your drives, idle and load power, acoustic and thermal behaviour of the finished enclosure — are marked as to be confirmed rather than estimated.

## Contents

- [What this architecture can implement](#what-this-architecture-can-implement)
- [Reference specification](#reference-specification)
- [How the implementation works](#how-the-implementation-works)
- [Where it fits — and where it does not](#where-it-fits--and-where-it-does-not)
- [FAQ](#faq)
- [Sources](#sources)

## What this architecture can implement

A NAS product lives or dies on storage topology, network throughput and idle power — in that order. On RK3588 those map onto the silicon as follows:

- **All-flash storage from one PCIe controller.** The PCIe 3.0 x4 root complex bifurcates to 4×1, so four M.2 NVMe SSDs each get a Gen3 x1 link. That is the defining layout of this product class: four compact, silent drives for RAID or pooled storage, with no PCIe switch chip in the BOM. The alternative split, 2×2, trades drive count for per-drive bandwidth; 1×4 suits a single-drive media box. The split is a board and device-tree decision made once, not a user setting.
- **Hybrid tiers from the combo ports.** Three further ports are PCIe 2.1 / SATA 3.0 combo interfaces — each is one or the other, decided at design time. In a NAS they are normally SATA: up to three 2.5″/3.5″ HDDs or SATA SSDs as the capacity tier beside the NVMe pool, or eSATA-style expansion. Budget them honestly: a combo port spent on SATA is not available for a PCIe peripheral.
- **Dual Gigabit Ethernet as the baseline.** Two GbE MACs cover link aggregation, separate LAN/backup networks, or a NAS-plus-router topology. Faster-than-Gigabit networking is not native to the SoC: a 2.5 GbE port means an external controller on PCIe, which competes for the same lanes as the NVMe slots. That trade — fourth NVMe slot versus 2.5 GbE — is the central product decision in this architecture, and it must be made on paper before layout.
- **Memory headroom for filesystems and services.** The 64-bit LPDDR4/LPDDR4X/LPDDR5 interface supports up to 32 GB, enough for copy-on-write filesystem caches, containers, photo indexing and backup agents running beside file serving. The octa-core CPU (4× Cortex-A76 up to 2.4 GHz + 4× Cortex-A55) handles SMB/NFS, checksumming and compression without the storage stack starving.
- **Media serving in hardware.** Decode of 8K@60 H.265/VP9/AVS2 and 4K@60 AV1, plus 8K@30 H.264/H.265 encode, makes on-the-fly transcoding for remote playback a hardware job instead of a CPU bonfire — see our [ffmpeg-rockchip guide](/blog/ffmpeg-rockchip-guide/) for the pipeline. The 6 TOPS NPU covers photo classification and face/object indexing locally, without sending a family archive to a cloud service.

## Reference specification

SoC capabilities below are the published manufacturer figures; drive, network-PHY and enclosure items are implementation choices, marked as such.

| Item | Detail |
| --- | --- |
| SoC | RK3588: 4× Cortex-A76 up to 2.4 GHz + 4× Cortex-A55 up to 1.8 GHz, 8 nm; Mali-G610 MP4 |
| NPU | 6 TOPS (INT4/INT8/INT16/FP16; no BF16/TF32) — local photo/media indexing class workloads |
| NVMe storage | PCIe 3.0 x4, configurable 1×4 / 2×2 / 4×1; the 4×1 split gives four M.2 NVMe slots at Gen3 x1 each, no switch chip |
| SATA storage | 3× PCIe 2.1 / SATA 3.0 combo ports, each assigned to SATA or PCIe at design time |
| Network | 2× Gigabit Ethernet MACs native; 2.5 GbE requires an external PCIe controller and consumes lanes — a product-level trade against NVMe slot count |
| Memory | 64-bit LPDDR4/LPDDR4X/LPDDR5, up to 32 GB |
| Video | Decode 8K@60 H.265/VP9/AVS2, 8K@30 H.264, 4K@60 AV1; encode 8K@30 H.264/H.265 |
| Other I/O | 2× USB 3.1 OTG (backup drives, UPS signalling via carrier design), HDMI 2.1 for local display/console |
| Power / enclosure | PMIC RK806-1; drive power sequencing, fan control, idle power and acoustics are enclosure design items, to be confirmed on the finished unit |

## How the implementation works

**Decide the lane budget first.** Every headline feature of this product class draws on the same pool: four NVMe slots, or two NVMe plus 2.5 GbE, or one x4 NVMe plus expansion. Write the lane map into the product definition before schematic capture, because the PCIe split, the combo-port assignment and the M.2 connector count are all fixed by the PCB. Retrofitting a network upgrade into a four-slot design is a new board, not a revision.

**Power and thermals are the real engineering.** Four NVMe drives under sustained write, plus HDD spin-up current on the SATA tier, set the power supply and sequencing design; a sealed or fanless enclosure sets the thermal ceiling for the SoC and the drives together. Sustained throughput, drive throttling behaviour and idle power must be measured in the actual enclosure with the actual drives — they are to be confirmed during bring-up, not quoted from lane speeds.

**Software stack.** This class of product runs a vendor Linux BSP or a mainline-leaning kernel with the storage stack — RAID or pooled filesystem, SMB/NFS serving, snapshot/backup scheduling, container runtime — as supervised services with power-loss-safe update and recovery. ECC memory is not part of this SoC's published specification; if your product promise depends on end-to-end data integrity, that requirement decides the platform before any feature list does. Our [RK3588 vs RK3576 comparison](/blog/rk3588-vs-rk3576/) covers why the smaller part is the wrong starting point here: no PCIe 3.0 x4 to split.

**Boot and recovery.** Keep the OS on eMMC or a dedicated boot device, not on the user data pool, so a failed pool never bricks the appliance; provide a documented recovery path (maskrom/USB) for field service. Those are system-design decisions, but they separate a NAS product from a development board in a box.

## Where it fits — and where it does not

**Fits:** compact all-flash home and small-office NAS, hybrid NVMe-plus-HDD media servers, backup appliances, and edge storage nodes that also transcode video or index photos locally. The [edge AI compute box solution page](/solutions/edge-ai-compute-box/) shows the sibling design when inference, not storage, leads.

**Does not fit:** products that promise ECC-backed enterprise storage, native 10 GbE, or many-bay HDD arrays — each needs a different platform class. At the other end, a single-drive file server with no transcoding needs far less silicon; an RK3566-class part with one SATA combo port is the honest starting point there.

Planning a NAS or storage appliance on RK3588? [Send us the project brief](/services/#brief) — drive count and type, network speed target, filesystem and services, enclosure and power budget — and our Shenzhen FAE desk will scope the lane budget and board design with you.

## FAQ

**How many NVMe drives can an RK3588 NAS have?**
Four, using the PCIe 3.0 x4 controller split as 4×1 — one Gen3 lane per M.2 slot, with no PCIe switch. The same controller can instead run 2×2 or a single x4 drive; the choice is fixed by board design.

**Can it do 2.5 GbE and four NVMe drives at once?**
Not from the SoC alone: dual Gigabit Ethernet is native, and a 2.5 GbE controller needs PCIe lanes that would otherwise feed an NVMe slot. Products in this class choose between the fourth slot and faster networking, or accept a switch chip's cost and power.

**What about SATA hard drives?**
Three PCIe 2.1 / SATA 3.0 combo ports can each be assigned to SATA at design time, giving up to three HDD/SATA-SSD bays beside the NVMe pool — the usual hybrid capacity tier.

**Does it transcode video for remote playback?**
Yes, in hardware: 8K@60 H.265/VP9/AVS2 and 4K@60 AV1 decode, 8K@30 H.264/H.265 encode per the Brief Datasheet. Sustained multi-stream behaviour depends on enclosure thermals and must be measured on the finished unit.

## Sources

- Chip specifications: manufacturer Brief Datasheet for RK3588 (rock-chips.com), cross-checked against our [RK3588 chip page](/chips/rk3588/) and [datasheets index](/docs/datasheets/). Drive counts describe what the published PCIe/SATA topology permits; sustained rates, power and acoustics depend on the drives and enclosure chosen and are flagged rather than asserted.
