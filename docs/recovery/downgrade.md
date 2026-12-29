---
title: Downgrading
description: Which firmware versions a 124 Spider can go back to, which it cannot, and why going back does not reopen what a newer version closed.
---

<script lang="ts" setup>
import DowngradeMatrix from "@theme/components/DowngradeMatrix.vue";
import SourceCite from "@theme/components/SourceCite.vue";
import DowngradeWalls from "@theme/components/diagrams/DowngradeWalls.vue";
</script>

# Downgrading

::: danger Coming back down does not give back what you lost
Flashing an older version moves the firmware. It does **not** restore tweak access. Once a unit has been
on 70.00.335 or later, the ID7 files and the serial credentials are gone, and going back to 70.00.100 by USB alone
leaves them gone. A 124 owner whose dealer had flashed 70.00.367 downgraded to 70.00.100 and still could
not run a tweak stick<SourceCite ids="A-03,F-21" />.

Being on 70.00.100 again is not the same as never having left it. **There is a way through, though.** Seventeen days later
the same owner wrote: *"Finally I solved the problem, I have firmware 70.00.100 and all the Fiat rebrabding, plus USB
access for tweaks."*<SourceCite ids="A-03" /> The post does not say how. Going by the plan the owner had agreed on, it was ID7 over
a serial console, pasted [at the end of the flash to 70.00.100](/procedure/serial#at-70-00-100) ⚠️<SourceCite ids="C2-11" />. It is the only full recovery of a 124 from a dealer-flashed 367 this project has found.
:::

::: warning Nothing here has been tested on a car by this project
This page collects what owners have reported. Where a path rests on a single report it says so, and
where the sources disagree it says that instead of picking a side.
:::

## What a downgrade is

A downgrade is the same USB flash as an upgrade, with an older package on the stick. Mazda's procedure and the pedal rule
apply unchanged, so follow [step 2](/procedure/flash) with the older files<SourceCite ids="F-20,F-24" />. For a two-file
version the order of the files is [disputed](#which-file-first); this site keeps step 2's. The region rule applies
too: the files must match your market.

What it does **not** need is serial access. That only matters for tweaking afterwards. In Tristan-cx5's
words, serial access "does not affect the update/downgrade option"<SourceCite ids="F-19" />.

What it costs is the same as any flash. Settings, radio favourites and paired phones are reset, so un-pair
your phones first<SourceCite ids="F-27,F-50" />.

## The two walls

<DowngradeWalls />

Inside a band, USB moves the unit up and down. Across a wall it only moves up:

- **Nothing below 59.00.502.** On any later version, the update screen simply does not list older
  packages<SourceCite ids="F-21,F-24" />. The firmware-downloads sticky on mazda3revolution puts it
  bluntly: if your car "was born with ANY 59.00.xxxx or above DO NOT roll back"<SourceCite ids="F-33" />.
  [Point of no return 1](/firmware/points-of-no-return#pnr-1).
- **Nothing below 74.00.310, once you are on it.** 74.00.230 could still go back to v70 by USB,
  tried on a unit out of the car. From 74.00.310 it cannot<SourceCite ids="F-13,F-19" />.
  [Point of no return 4](/firmware/points-of-no-return#pnr-4).

Crossing either wall takes an SPI-NOR programmer on the opened unit: an older failsafe image written
straight to the flash chip, and the boot-select byte set so the unit installs from the
stick<SourceCite ids="F-19,F-27" />. That is the same bench work as
[recovering a bricked unit](/recovery/brick), and the same warnings apply.

⚠️ Two limits. Owners warn against this method on a unit that was **delivered** with 74.x, and one puts the
limit at 70.00.335 from the factory<SourceCite ids="F-19" />. No 124 left the factory so, but a replacement
unit can have. And this project holds no verified copy of an older image.

## Every documented path

This is the complete list of downgrades the sources describe, including the ones that cannot be done and
the one nobody has reported doing:

<DowngradeMatrix />

## Why people downgrade, and whether you still need to

### A dealer flashed 70.00.367

This is the most common reason. Mazda's dealer system holds only the newest firmware<SourceCite ids="A-03,F-13" />,
and 70.00.367 is the build where [serial login stops working altogether](/firmware/points-of-no-return#pnr-3).
There are four ways out, and they cost different things:

- **Down to 70.00.352 by USB, then ID7 v2 over serial during that flash.** This is the documented
  pre-2025 escape<SourceCite ids="F-21,F-54b" />. It needs the unit out of the dash and a serial adapter
  wired to it. [The serial page has the procedure](/procedure/serial#on-70-00-335-or-352).
- **Stay on 70.00.367 and use the mp3 method.** No downgrade and no serial. ⚠️ On 367 this rests on a
  single report, from April 2026<SourceCite ids="B-04" />. [Step 3](/procedure/rebrand#mp3-only).
- **Down to 70.00.100 by USB, then the mp3 method there.** The mp3 method is confirmed on 70.00.100, and
  the downgrade is documented. ⚠️ No report found combines the two on one car.
- **Down to 70.00.100 with the console attached, and ID7 pasted at the end of that flash.** ⚠️ One experienced owner of
  another Mazda says it works<SourceCite ids="C2-11" />, and it is probably how the 124 above was recovered.
  [The serial page](/procedure/serial#at-70-00-100) has what is known.

The sources do not support declaring one of these the right choice. The first is the oldest and best
documented, and the most invasive. The second is the least work and the least evidenced.

### Your car is on 74.00.310 or later

Before 2025 the only way to get the branding and navigation back meant getting back to v70, and from
74.00.310 that needs a programmer. The mp3 method now runs `MazdaToFiatV70AIO` on 74.00.324
with a few script edits<SourceCite ids="B-04" />, so the trip back is no longer needed for that. ⚠️ On 74.00.311 one owner
of another Mazda reports the method working<SourceCite ids="F-19" />; nobody has reported the rebranding tool there.
[Step 3](/procedure/rebrand#mp3-only) has the edits.

### For touchscreen Android Auto

On v70, Android Auto has no touchscreen, by Mazda's design. One 124 owner went back from 70.00.100 to
59.00.502 to run the older community Android Auto with touch instead<SourceCite ids="A-05" />. That
trade gives up official CarPlay and Android Auto through the hub, and 59.00.502 is itself a point of no
return for USB tweaking.

## ❓ Which file first: unresolved {#which-file-first}

The question only arises when the target is a two-file version, 70.00.100 or older. From 70.00.335
there is a single update package, with no failsafe file<SourceCite ids="F-49,F-24" />, so 367 → 352 has
no order to get wrong. For a two-file target such as 59.00.502, the sources disagree:

- **Failsafe first**, the upgrade order, worked for an owner who went from 70.00.021 to 59.00.545 with a copy of the
  firmware from a dealer<SourceCite ids="F-20" />.
- **Reinstall first** is what an older guide prescribes for downgrades. Tristan-cx5 called it the safe way
  and the upgrade order "unsafe if some problem occurs"; one owner in the same thread did it that
  way<SourceCite ids="F-20" />, and on a bench unit the half-way state, new system with the old failsafe, did
  start<SourceCite ids="F-29" />.

Failsafe first has **the same dangerous stretch going down as going up**: from the end of the failsafe to the end of the
reinstall the unit must not lose power. Everything on [step 2](/procedure/flash#before-the-bar) applies.

Why it can matter: the failsafe and the operating system are separate images, and each package replaces
only its own, so the two can end up from different versions. One owner, trying to come back **up** to 70.00.100 after a
downgrade, was stuck for a while with **OS 59.00.502 and failsafe 70.00.100A**. The unit ran, but that is a
combination nobody designed or tested<SourceCite ids="A-05,F-27" />.

Both orders have worked, and neither has a controlled comparison behind it. **For 70.00.100 this site uses failsafe first**,
as in step 2, on the wizard and on the card. That is a choice, not a finding ⚠️. It is the order Mazda prescribes for
these two files, it has worked on the way down, and the other order has a known way to fail on the way up: the
[loop at about 2 %](/recovery/#system-failure-loop). Whichever you use, check afterwards that both versions on the About screen match, as
[step 5](/procedure/verify) describes.

## ⚠️ The CarPlay hub and older firmware

The new hub needs **70.00.021 or later** to work<SourceCite ids="F-23" />. Below that, the unit does not
drive it, so a downgrade to 59 means refitting the original hub to have working USB at all.

Whether the original hub must also be in place **to perform** a downgrade below v70 is not established.
Ameridan thought it would have to be, and said he was not sure<SourceCite ids="A-03" />. The one 124 owner who went down
to 59 and wanted to come back says that worked only after refitting the original hub. But the same owner had flashed both
ways with the new one before, and later blamed the stick ⚠️<SourceCite ids="A-05" />. The safe assumption follows Mazda's own rule for upgrades: firmware with
the original hub fitted ([the procedure's order of operations](/procedure/)).

## There is no road back to stock Fiat

People look for it here, so here it is plainly: **you cannot go back to Fiat firmware.** Fiat never
released a v70. Its 59.00.5xx packages are not available to owners, and no report has been found of
anyone flashing one onto a unit running Mazda firmware<SourceCite ids="A-04,F-15,B-10" />. The
nearest thing to stock is Mazda firmware with the Fiat branding restored, which is what
[step 3](/procedure/rebrand) does.

What does reverse completely is the hardware. Refit the original hub and everything works as before,
apart from CarPlay and Android Auto.

[Troubleshooting](/recovery/) · [recovering a bricked unit](/recovery/brick) ·
[points of no return](/firmware/points-of-no-return)
