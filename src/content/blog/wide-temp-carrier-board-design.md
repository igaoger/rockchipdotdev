---
title: Designing Industrial −40°C Carrier Boards for Rockchip SOMs
slug: wide-temp-carrier-board-design
noindex: true
badge: Hardware Design
type: Guide
chip: RK3588
chipKey: rk3588
relatedPosts:
  - designing-a-40c-carrier-board-for-rk3588
relatedSolutions:
  - edge-ai-compute-box
seoTitle: "Designing Industrial −40°C Carrier Boards for Rockchip SOMs | Rockchip Case Studies"
seoDescription: "Best practices from our Shenzhen hardware team: wide-voltage DC surge protection, Ethernet magnetics isolation, and LPDDR4X/5 length-matching rules for…"
category: Case Studies
date: "2026-12-20"
author: Solutions Engineering Team
excerpt: "Best practices from our Shenzhen hardware team: wide-voltage DC surge protection, Ethernet magnetics isolation, and LPDDR4X/5 length-matching rules for…"
chips:
  - RK3588
tags:
  - RK3588
  - Guide
  - Hardware Design
---

Best practices from our Shenzhen hardware team: wide-voltage DC surge protection, Ethernet magnetics isolation, and LPDDR4X/5 length-matching rules for wide-temperature designs.

## Why wide temperature changes the design

A carrier board that works beautifully on the bench at 25°C can fail in the field for reasons that have nothing to do with the SoC: electrolytic capacitors that lose capacitance in the cold, oscillators that drift, connectors that contract. Designing for a −40°C to +85°C operating target means reviewing every carrier-board component against that range — the SOM is the vendor’s problem; everything around it is yours.

## Power input and protection

Industrial installs rarely offer a clean bench supply. Our standard practice for wide-temp carriers is a wide-voltage DC input stage with surge and transient protection sized for the installation class, reverse-polarity protection, and filtering that keeps conducted noise from the DC feed out of the SoC rails — with explicit attention to cold-start behaviour at −40°C.

Derate generously: components run near their limits age fastest exactly where the temperature is most extreme, and a field replacement costs more than every component upgrade on the board combined.

## Signal integrity: Ethernet and LPDDR

Ethernet magnetics need proper isolation between the PHY and the outside world — the network cable is the longest antenna attached to the product and the most likely path for surges and ESD. For memory, the LPDDR4X/5 length-matching rules from the SOM hardware manual are not suggestions: matched, impedance-controlled routing is what keeps the memory interface training reliably across the full temperature range.

## Validation before production

Validate in a chamber, in stages: cold start at the minimum temperature, sustained load at the maximum, and thermal cycling between them while the product runs its real workload — inference, video, network traffic — not an idle desktop.
