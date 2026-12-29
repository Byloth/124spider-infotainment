---
title: Risks and one-way doors
description: The four steps of the 124 Spider upgrade that cannot be undone, how a unit is bricked, and what it costs to bring one back.
---

<script lang="ts" setup>
import GlossaryTip from "@theme/components/GlossaryTip.vue";
import SourceCite from "@theme/components/SourceCite.vue";
</script>

# Risks and one-way doors

Two kinds of thing can go wrong, and they are not the same. One is **reversible with a version number** —
you flashed too far and closed a door, and getting back means understanding which doors are one-way. The
other is **a brick** — the unit boots nothing at all. This page explains both plainly, because the brick
in particular is preventable once you understand how it happens.

## The one-way doors

Four firmware versions close something behind you: USB tweaks at 59.00.502, ID7 at 70.00.335, the serial login at
70.00.367, and the road back to v70 at 74.00.310. [Points of no return](/firmware/points-of-no-return) says what each one
closes and whether anything reopens it. They are the reason this guide targets
[70.00.100A](/firmware/#v70-00-100a) and not the newest firmware.

## The brick, and exactly how it happens

The catastrophic outcome is a **black screen with the radio still playing and every control dead**. It has
one common cause, and understanding it is most of avoiding it.

A firmware release for the 124 is **two packages**<SourceCite ids="B-01" />:

1. the <GlossaryTip term="failsafe package">**failsafe**</GlossaryTip> (~7 MB) rewrites the bootloader and updater, and installs **first**;
2. the <GlossaryTip term="reinstall package">**reinstall**</GlossaryTip> (0.9–2.3 GB) rewrites the operating system, and installs **second**.

From the end of the first until the second has finished, the unit is set to boot something that is not fully written
yet. If it loses power in that stretch, it can start neither the old system nor the new one<SourceCite ids="F-19,F-38a" />.
Two things cause it: switching the car off because the second file would not start, and the car's accessory power, which
**times out at about 25 minutes** while the reinstall takes longer than that<SourceCite ids="F-49" />.

::: danger Keep the unit powered through the whole flash
Press and release the clutch (manual) or brake (automatic) **before each Install, and again roughly every 20
minutes**, to reset the accessory timeout. **Never turn the ignition off during the process, even if the second file
fails to start**: [step 2](/procedure/flash#before-the-bar) says what to do then. A battery charger is Mazda's own
requirement for the job<SourceCite ids="F-50" />.
:::

## What recovery actually costs

If it does brick, it is **not recoverable from the driver's seat** — but it is usually recoverable on the
bench<SourceCite ids="F-19,F-03,F-23" />:

| Route | Cost | What it involves |
| --- | --- | --- |
| **SPI-NOR programmer** | **under €50** | A CH341A programmer and a SOIC16 clip (3.3 V). Write `0x00` at offset `0x010000` so the unit boots the failsafe, then feed it the reinstall. Some nerve required. |
| **Used replacement CMU** | **€190–600**, from $125 in the US<SourceCite ids="A-04" /> | Any MZD-1 unit is plug-and-play; you then run the upgrade on it. |
| **New CMU** | **€1000–1500** | Dealer part. |

**A dealer will replace the unit; a dealer will not un-brick it.** The bench procedure is on
[recovering a bricked unit](/recovery/brick).

## What is reversible, stated fairly

It is worth being clear about which half of this upgrade you can undo:

- **The hardware change is fully reversible.** Refit the original USB hub and the car works exactly as it
  did — you simply lose CarPlay/AA again. Nothing about the retrofit is permanent.
- **The firmware change largely is not.** There is no stock-Fiat image to flash back (Fiat never made a
  v70), and several of the version thresholds above are one-way. You can move *within* a band, but you
  cannot generally return the car to how it left the factory.

Going in knowing that asymmetry — cheap, reversible hardware over one-way, un-stock-able firmware — is the
honest basis for deciding whether to start at all.

---

**Related:** [start here](/guide/) · [what you gain and lose](/guide/what-changes) ·
[which route is mine?](/guide/route) · [points of no return](/firmware/points-of-no-return) ·
[recovering a bricked unit](/recovery/brick)
