---
title: Is my car eligible?
description: Does your 124 Spider qualify? Which screen it needs, where to read the firmware version, and what each version means for you.
---

<script lang="ts" setup>
import VersionDecoder from "@theme/components/VersionDecoder.vue";
import GlossaryTip from "@theme/components/GlossaryTip.vue";
import SourceCite from "@theme/components/SourceCite.vue";
</script>

# Is my car eligible?

Two things decide eligibility: the **display** your car has, and the **firmware version** it is running.
The first is a hard yes/no. The second does not decide *whether* you can upgrade so much as *how hard it
will be* — and, in a couple of cases, whether you are already stuck.

## The 7-inch requirement

::: warning This does not work on the 3-inch display
Only cars with the **7-inch touchscreen** can be upgraded. The small **3-inch display** fitted to some
Classica trims runs different hardware, and there is no path to CarPlay on it at all<SourceCite ids="A-01" />.
Nothing else on this site applies to a 3-inch car. Check this first, before reading further.
:::

If you are not sure which you have: the 7-inch is the central tablet-style touchscreen that sits on top of
the dashboard. The 3-inch is a small strip display and is not a touchscreen.

::: warning Japanese cars are not covered
The Abarth 124 was sold in Japan<SourceCite ids="A-33" />, but no source this project has found documents this
upgrade on a Japanese car. Its firmware and navigation are different, and the restore tool does not cover them.
If your version string contains `JP`, do not follow this guide.
:::

## Read your firmware version

Everything downstream depends on knowing your exact version. On the car:

**`HOME → SETTINGS → SYSTEM → ABOUT → VERSION INFORMATION`**

You will see a string like `59.00.502A EU N` or `70.00.100A NA N`. The parts of it — version, region,
revision, nav protocol — are explained in full on [regions and file naming](/firmware/regions). Paste it
below and this will decode it and tell you which route it puts you on. Some cars show the letter after the number
(`59.00.502A`) and some do not (`59.00.502`); it makes no difference to the route.

<VersionDecoder />

## What your starting point means

Every 124 can *reach* CarPlay in principle, but the version your car is on now decides which door is still
open to get a <GlossaryTip term="tweak">tweak</GlossaryTip> onto it. This table covers every starting situation; none is hidden behind the
decoder above.

| You are on | Situation | What it means for you |
| --- | --- | --- |
| **56.00.521 / 56.00.530** | Factory firmware of MY2017–early-2018 cars | The easy path. <GlossaryTip term="ID7" /> can still be installed straight from USB — see [the matrix](/firmware/#v56). |
| **59.00.502 / 504 / 545** (Mazda) | USB side-loading already closed | ID7 must have been installed earlier, or you use a <GlossaryTip term="serial console" /> or the <GlossaryTip term="mp3 method" />. [The lock](/firmware/#v59-00-502). |
| **59.00.524 / 562 / 563** (Fiat) | Fiat's own later builds — the "latest Fiat" trap | No CarPlay, side-loading already dead. [Why this traps people](/firmware/#v59-fiat). |
| **70.00.021 – 70.00.150** (Mazda) | Already on v70 | On 70.00.100, nothing to flash: go straight to [step 3](/procedure/rebrand). On the others, flash 70.00.100 first. |
| **70.00.335 / 352** | ID7 has been deleted by the firmware | Serial console during the flash, or the mp3 method. [The shutdown](/firmware/#v70-locks). |
| **70.00.367 / 74.x** | Serial gone too | The mp3 method. On 367 a downgrade to 352 or 335 also reopens the serial route. [Points of no return](/firmware/points-of-no-return). |

The [route wizard](/guide/route) turns this into a single answer once it knows your version and whether
ID7 is already installed.

## Two things worth knowing before you buy or flash

**Replacement units often arrive locked.** A <GlossaryTip term="CMU" /> fitted as a warranty or repair replacement frequently
comes on **59.00.563** — Fiat's latest, and already tweak-locked<SourceCite ids="B-01,A-01" />. If your
car has had its head unit replaced, check the version before assuming you are on the easy path.

**A permanently locked car has one escape: different hardware.** If your unit is on a build past every
tweak route and you cannot get in, the community's answer is to fit a **used v56 CMU** and run the easy
path on that instead — any MZD-1 head unit from any Mazda is plug-and-play and is not VIN-locked to a
particular car<SourceCite ids="A-01" />. It is a last resort, not a first choice, but it exists.

::: warning ⚠️ From Fiat 59.00.562 or 563: few reports, none complete {#from-59-00-563}
Owners have gone from these builds to Mazda firmware, but no report names both ends of the step to **70.00.100A**:

- A 2019 Abarth delivered on **59.00.563** went to "new Mazda CMU v70 firmware", with ID7 put in over serial first. The
  owner does not say which v70<SourceCite ids="A-34" />.
- Another 2019 Abarth went from **59.00.562** to Mazda's 59.00.502 "without trouble"<SourceCite ids="B-01" />.
- One owner reports "v59 to v70 and then tweaks via USB mp3 bypass works", without naming the
  builds<SourceCite ids="A-13" />.
- A Fiat dealer flashed Mazda 74.x over **59.00.562**, by mistake<SourceCite ids="F-59" />.
- Against: one owner called a 59.00.563 replacement unit "not upgradable"<SourceCite ids="A-01" />.

It probably works. Treat it as a step with few witnesses.
:::

---

**Related:** [start here](/guide/) · [what you gain and lose](/guide/what-changes) ·
[which route is mine?](/guide/route) · [firmware version matrix](/firmware/) ·
[regions and file naming](/firmware/regions)
