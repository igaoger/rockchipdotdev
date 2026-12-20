---
title: "Porting Linux 6.1 to RK3588: Device Tree Guide"
slug: porting-linux-6-1-device-tree-rk3588
noindex: false
category: Engineering Notes
author: Solutions Engineering Team
date: "2026-12-18"
updated: "2026-12-18"
readMinutes: 7
chips:
  - RK3588
excerpt: "Moving a custom RK3588 board to Linux 6.1 is mostly device tree work — but first choose vendor BSP or mainline, because that decision fixes your NPU, codec and ISP stack. Then enable only the peripherals your carrier actually routes."
seoTitle: "Porting Linux 6.1 to RK3588: Device Tree Guide | Rockchip Blog"
seoDescription: "Port Linux 6.1 to a custom RK3588 board: vendor BSP vs mainline, device tree steps for Ethernet and PCIe, a bring-up checklist and common probe failures."
tags:
  - RK3588
  - Guide
  - Linux BSP
---

*Most of a kernel port is device tree work: pinmux, clocks, and one peripheral at a time — after you pick vendor BSP or mainline.*

## The short answer

Porting Linux 6.1 to a custom <strong><a href="/chips/rk3588/">RK3588</a></strong> board is mostly device tree work: pinmux, clocks, regulators and enabling exactly the peripherals your carrier routes. But the first decision is not in the DTS at all. It is which kernel family you are porting to — Rockchip's vendor 6.1 BSP tree, or a mainline kernel — because that choice fixes your NPU driver, video codec stack, ISP path and even the device tree bindings you must write against.

Choose the vendor 6.1 tree when the product needs the full accelerator set as Rockchip ships it: RKNN models on the NPU, MPP hardware encode and decode, and the vendor camera/ISP pipeline. Choose mainline when long-term security maintenance matters more and your product can live with what upstream supports today. Mixing the two — a vendor device tree on a mainline kernel, or the reverse — is the classic way to lose a week: compatible strings simply do not match, and drivers silently never probe.

## Before you start: three inputs

A kernel port is won or lost before the first compile. Assemble three inputs: the SOM or board hardware manual, your carrier schematic (yours, not the reference board's), and the kernel tree that shipped with your BSP as a read-only reference. Every device tree decision should trace back to one of those documents; if a node cannot be justified from the schematic, it probably should not be enabled.

Work on a copy of the closest reference board's device tree, renamed for your board, and change it in small, bootable steps. The discipline that saves projects is boring: one peripheral per commit, one serial boot log per commit. Keep the stock configuration bootable at all times so a bad pinctrl change is a bisect, not an excavation.

## Device tree: what usually changes

Three categories account for nearly all carrier-board DTS work. <strong>Pinctrl:</strong> pinmux groups for the interfaces your carrier routes — UARTs, I2C, SPI, CAN, the RGMII pins for a second Ethernet port — checked against every other function sharing those balls. <strong>Clocks and power:</strong> assigned clocks, regulators and power domains for anything that differs from the reference design, including PHY and PCIe slot supplies. <strong>Node enables:</strong> flipping <span class='mono'>status</span> on the SoC nodes your board actually populates — GMAC, PCIe, USB, display, MIPI CSI — and explicitly disabling the ones it does not.

The RK3588 rewards this care: with PCIe 3.0, dual Gigabit Ethernet and multiple display outputs on the die, a carrier typically enables a subset, and the tree should say exactly that subset. Inherited nodes left on 'just in case' are a real failure mode — a phantom peripheral can claim pins, clocks or a regulator your real hardware needs, and the resulting probe errors point everywhere except at the cause.

## Example: enabling carrier peripherals

The snippet below is the shape of the change for a carrier that adds a second Gigabit Ethernet port and an NVMe slot on the vendor 6.1 tree. Node names follow the RK3588 vendor-tree conventions; confirm them against your SOM vendor's tree, PHY wiring and reset GPIOs before building — the <span class='mono'>phy-mode</span> in particular must match how your PHY adds its RX/TX delays.

`rk3588-carrier.dts`

```dts
/dts-v1/;
#include "rk3588.dtsi"

/ {
	model = "Custom RK3588 carrier board";
	compatible = "rockchip,rk3588-custom", "rockchip,rk3588";
};

/* Second Gigabit Ethernet port on the carrier board */
&gmac1 {
	phy-mode = "rgmii-rxid";
	status = "okay";
};

/* PCIe 3.0 slot for an NVMe SSD */
&pcie3x4 {
	status = "okay";
};
```

## The NPU trap: one block, two device trees

The sharpest illustration of the vendor/mainline split is the NPU. In Rockchip's 6.1 tree the three cores are described as a single node driven by the out-of-tree <span class='mono'>rknpu</span> driver and used through the RKNN runtime with .rknn models. In mainline, since Linux 6.18, the same hardware is three per-core nodes driven by the upstream <span class='mono'>rocket</span> accel driver, reached through Mesa's Teflon delegate. The compatible strings do not overlap, so a device tree from one family binds nothing in the other — and the model format, runtime library and device node all change with the choice.

Practical consequence: decide the NPU stack before you freeze the board file, not after bring-up. If your product roadmap depends on RKNN-Toolkit2 conversion and multi-core model execution as Rockchip ships them, that is a vendor-kernel product. If you can build on the upstream stack and accept its narrower scope, mainline buys you a maintained kernel. Either is defensible; drifting between them mid-project is not.

## Bring-up checklist

Boot with the serial console attached and read the log top-down: bootloader handoff, kernel decompression, then driver probes in device tree order. A peripheral that fails to probe almost always traces to a pinctrl conflict, a missing or misnamed regulator, or a clock that was never assigned — all visible in the log before you reach for a scope. Check <span class='mono'>/proc/device-tree/compatible</span> first to confirm the board actually booted the DTB you think it did; stale DTBs in the boot partition cause a surprising share of 'impossible' bugs.

Bring peripherals up in dependency order: console UART, storage, Ethernet, USB, then PCIe, display and camera last. Verify each under load, not just at probe — link training, DMA and thermal behaviour fail differently from enumeration. Only after the stock configuration is stable should real-time or performance work start: PREEMPT_RT configuration, CPU frequency policy and NPU runtime integration each change system behaviour, and each deserves its own baseline. Plan the maintenance horizon too: upstream fixes for the 6.1 LTS line are scheduled to end in December 2027, so a product shipping on the vendor tree needs a stated answer for security updates after that date.

## FAQ

<strong>Can I run a mainline kernel on my RK3588 board?</strong> Yes, if a board device tree exists upstream or you write one against mainline bindings. CPU, storage, USB, Ethernet, PCIe and the Mali-G610 GPU via the open Panthor driver are the mature parts; check VPU, ISP and NPU coverage against your product's actual needs before committing.

<strong>Why does my peripheral not probe?</strong> In order of frequency: the node is still <span class='mono'>status = "disabled"</span> in an included file, a pinctrl group conflicts with another function, a regulator or clock phandle points at the reference board's hardware, or the compatible string belongs to the other kernel family's binding.

<strong>Should a new design start on 6.1?</strong> If it needs RKNN, MPP encode or the vendor ISP, yes — that is where Rockchip's maintained vendor tree is, and newer vendor branches should be evaluated on their maintenance activity, not their version number. If it needs none of those, evaluate mainline first and keep the vendor tree as the fallback.

<strong>Does the same pattern apply to RK3566/RK3568?</strong> Yes. The smaller parts follow the same vendor-versus-mainline structure with a narrower peripheral set; see our <a href="/blog/getting-started-with-rk3566/">RK3566 guide</a> and the <a href="/docs/">Docs Center</a> for the chip-level detail.

## Porting a custom RK3588 board?

If you are bringing up a custom carrier or SOM design and want the BSP done once, properly — device tree, kernel configuration, driver integration and a boot log you can defend in review — send us the schematic-level interface list and target OS through the <a href="/services/">custom hardware services</a> page, or write to info#rockchip.dev. Tell us which kernel family you are targeting and which accelerators the product actually uses; that determines the honest scope.

## Sources and caveats

Kernel-family facts above are drawn from public sources checked on 2026-12-18: analysis of Rockchip's develop-6.1 vendor tree and the mainline rocket NPU driver (<a href="https://www.techveda.live/2026/12/04/rk3588-npu-stack-edge-ai-camera/">RK3588 NPU stack analysis</a>), the same site's BSP maintenance tracker for branch activity and the 6.1 LTS horizon (<a href="https://www.techveda.live/bsp-tracker/">BSP Tracker</a>), and a board vendor's mainline kernel guide for board DTS locations and the vendor/mainline feature-coverage warning (<a href="https://community.t-firefly.com/en/docs/mainline/bsp/Kernel/start">vendor community docs</a>). Node names in the example follow vendor-tree conventions and must be confirmed against your exact BSP release; upstream coverage changes with every kernel release, so re-check it for the version you ship. Rockchip.dev is an independent solutions provider and is not affiliated with Rockchip Electronics.
