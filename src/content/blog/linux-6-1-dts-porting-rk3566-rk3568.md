---
title: "Porting Linux 6.1 & Device Tree on RK3566 / RK3568"
slug: linux-6-1-dts-porting-rk3566-rk3568
noindex: true
badge: "BSP & Kernel"
type: Guide
chip: RK3566
chipKey: rk3566
relatedPosts:
  - porting-linux-6-1-device-tree-rk3588
  - getting-started-with-rk3566
relatedSolutions:
  - industrial-hmi-gateway
seoTitle: "Porting Linux 6.1 & Device Tree on RK3566 / RK3568 | Rockchip Case Studies"
seoDescription: "Step-by-step Rockchip Device Tree porting: configuring pinctrl and pinmux, GMAC RGMII clock delays, PREEMPT_RT real-time patches, and CAN node setup when…"
category: Case Studies
date: "2026-12-20"
author: Solutions Engineering Team
excerpt: "Step-by-step Rockchip Device Tree porting: configuring pinctrl and pinmux, GMAC RGMII clock delays, PREEMPT_RT real-time patches, and CAN node setup when…"
chips:
  - RK3566
tags:
  - RK3566
  - RK3568
  - Guide
  - Linux BSP
---

Step-by-step Rockchip Device Tree porting: configuring pinctrl and pinmux, GMAC RGMII clock delays, PREEMPT_RT real-time patches, and CAN node setup when moving a design to the 6.1 LTS kernel.

## The engineering question

Moving a production design to the Linux 6.1 LTS kernel is mostly device tree work: the driver set is stable, but pinctrl, clock delays and node enables have to match the carrier board exactly — on RK3566, and on its interface-rich sibling RK3568.

## What the guide covers

Step-by-step Rockchip Device Tree porting: configuring pinctrl and pinmux, GMAC RGMII clock delays, PREEMPT_RT real-time patches, and CAN node setup when moving a design to the 6.1 LTS kernel.

The RK3566 BSP material in the Docs Center covers the same ground from the software side: pinctrl, GMAC RGMII delays, PREEMPT_RT patches and panel / backlight nodes when migrating from older kernels.

## RK3566 or RK3568?

Same CPU class, different interface sets. RK3566 is the cost-optimized part with a single GbE MAC; RK3568 adds dual Gigabit Ethernet, 3× CAN, PCIe 3.0 and ECC memory options. The porting workflow is shared — the device tree is where the two boards diverge.
