---
title: Troubleshooting
description: "Black screen, stuck update, no sound, no maps: what 124 Spider owners have seen after the upgrade, what caused it and what fixed it."
---

<script lang="ts" setup>
import SourceCite from "@theme/components/SourceCite.vue";
import SymptomTree from "@theme/components/SymptomTree.vue";

import { BENCH, FAILURES } from "../.vitepress/data/failures";
</script>

# Troubleshooting

::: danger Were you in the middle of a firmware flash?
**The screen still works:** do not switch off. Go to
[the bar has not appeared: stay powered](/procedure/flash#before-the-bar).

**The screen is black, the radio or the last audio source keeps playing, and neither the knob nor the
touchscreen responds:** this is the classic brick. The unit lost power between the failsafe and the
reinstall package<SourceCite ids="F-19,F-03" />. **It cannot be fixed from the driver's seat.** Go to
[recovering a bricked unit](/recovery/brick). The NAV+BACK+MUTE reset does not fix it, and neither does
pulling the ROOM fuse or disconnecting the battery. Owners have tried all three<SourceCite ids="F-19,F-35,F-37" />.
:::

::: tip A black screen with no flash under way is something else
Do not open the unit for it. In this order:

1. **Restart the unit:** hold **Nav + Mute** for 10 seconds.
2. **Were you on the diagnostic screen?** You may have touched
   [DISPLAY TOGGLE](#display-toggle-black-screen), which switches the display off.
3. **The blind factory reset** that ASH8 published, a sequence of knob movements. It does nothing for a bricked
   unit, and it erases your settings<SourceCite ids="B-15" />.
4. If the screen has been going black now and then, and more and more often, suspect
   [the hardware](#cmu-dying-hardware).
:::

Most other problems can be dealt with where you sit. The {{ BENCH.length }} entries marked *bench* in the
catalogue below cannot: there, owners needed a flash programmer or another unit.

::: warning Nothing here has been tested on a car by this project
This page collects what owners have reported and what fixed it for them. A fix that worked once is a
lead, not a guarantee. Where an entry rests on a single report it says so.
:::

## Find your phase

The catalogue below is grouped by when the problem appeared:

- [During the firmware flash](#phase-during-flash): the update stops, fails or loops.
- [After the flash](#phase-after-flash): the flash finished, but something is missing or locked.
- [After installing tweaks](#phase-after-tweaks): the firmware was fine until a tweak package ran.
- [After the hardware install](#phase-hardware): the dash has been apart.

The problems owners hit most often are written out first.

## The common ones

### Black screen, radio still playing, controls dead

The brick above. The usual causes are switching the
car off "to check the stick", a disconnected battery, or the 25-minute ACC timeout. The last one is why
[step 2](/procedure/flash) has you press the pedal every 20 minutes<SourceCite ids="F-19,F-03" />.

→ [catalogue entry](#black-screen-after-failsafe)

### "Install Not Successful: System Failure", looping at about 2 %

The update validates, fails and starts again every 5 to 10 seconds. It has meant that the reinstall
package was chosen before the failsafe, that a file was corrupt or incomplete, or that the stick was
failing<SourceCite ids="F-23,F-47,F-30" />. Leftover tweaks have also been blamed. That is disputed,
and [step 1 explains why this site removes them anyway](/procedure/prepare#tweaks-left-installed).

**If a stick or a file is to blame**, a different stick is what has worked: three owners got through with an
old, small or USB 2.0 one<SourceCite ids="F-31" />. Recheck the hashes on
[obtaining and verifying](/firmware/obtaining) too, and take the navigation SD card out.

**If you chose the reinstall first**, there may be no way out from the seat. One owner is reported to have
got through by repeating **Mazda's own recovery**, which uses the ROOM fuse (F26 on a 124) and is quoted in
full on [step 2](/procedure/flash#after-the-bar). ⚠️ This project has read that report only as a search
snippet<SourceCite ids="F-57" />. Another owner tried more than a hundred times without
success<SourceCite ids="F-19" />, and a 124 owner with a correct checksum, sticks from 2 to 64 GB and a serial console gave
up and bought another unit<SourceCite ids="F-63" />. **If the diagnostic screen opens again**, install the failsafe first. If it
does not, this is [bench work](/recovery/brick).

**If you have a [serial console](/procedure/serial#wire-it) attached**, two more things have worked, for one person each ⚠️.
Neither was a 124:

- **The log folder was full.** On the way from 70.00.367 to 352 one owner's update failed at 99 %, again and again. The
  console said "No space left on device". Emptying one folder let the update finish<SourceCite ids="F-54b" />. The
  command, as the post gives it:

  ```sh
  rm -rf ./tmp/mnt/data_persist/log/dumps/*
  ```

- **The two halves were from different versions**, on units up to v59, which still accept the login `root` with the
  password `jci`. Somebody who repairs these units has "used this fix multiple times"<SourceCite ids="F-19" />. It leaves
  a file on the unit, and an empty file called `jci-looptestin` on the stick, before the update is tried again:

  ```sh
  cd /mnt/data_persist/
  touch checksum_result.txt
  echo "C1" >> checksum_result.txt
  ```

→ [catalogue entry](#system-failure-loop)

### "Failed to validate package certificate"

Also seen as *"Verification not successful. Certificate validation failed"*. Usually it is the file or the
stick: an antivirus program altered the download, the file is partial or for the wrong region, or the
stick is failing<SourceCite ids="F-19,F-47,F-26,F-24" />. ⚠️ A matching hash does not rule it out. One 124
owner reports this error, and then a dead unit, with files whose hashes matched<SourceCite ids="A-12" />
([the account](/firmware/obtaining#eu-certificate-report)). Check the hash of the
copy **on the stick**, not only of the download.

One cause is easy to miss: **the new CarPlay hub was fitted before the update.** Mazda's order is firmware
first, with the original hub in place, and hardware last. Refit the old hub, update, then fit the new
one<SourceCite ids="F-26,F-24" />. See [the procedure's order of operations](/procedure/).
→ [catalogue entry](#certificate-validation-failed)

::: danger If the failsafe is already in and the reinstall will not start, do not switch off
The same goes for a reinstall that sits on "Connecting to firmware", and for a failsafe that reported an
error. The unit is one step from the brick. At least ten owners switched off or lost power at that point,
and every one of them ended with a black screen<SourceCite ids="F-19,F-22,F-23,F-37,F-40" />.

**Press the pedal, leave the charger on, and follow
[the bar has not appeared: stay powered](/procedure/flash#before-the-bar).** Do not start with Mazda's
ROOM-fuse recovery. Its first step is switching off, and Mazda gives it for an update whose progress bar
has already appeared<SourceCite ids="F-50" />.

⚠️ No source describes a tested way out of this exact state. That advice is reasoning from the failures.
:::

### Stuck at 19–21 %

The update stops, reports failure, and the radio freezes. In the one detailed report it was a no-name
32 GB stick. A branded stick worked. The same report also names fitting the hub before the update as a
cause<SourceCite ids="F-36" />. [Step 1](/procedure/prepare#the-usb-stick) has the stick rules.
→ [catalogue entry](#stuck-19-21-percent)

### The stick is not recognised, or no update is listed

The usual causes are the wrong format (exFAT, NTFS, or a stick formatted on a Mac, which adds hidden
files), a USB 3.0 stick, one larger than 16 GB, or a dead USB port in the
car<SourceCite ids="F-24,F-28,F-31,F-01" />. Reformat as FAT32 on Windows, or try an old 2 GB USB 2.0
stick.

**If the stick is read but the version you want is not listed**, that may be deliberate. From 59.00.502
the unit hides older packages, and from 74.00.310 it hides everything below 74.00.310. See
[points of no return](/firmware/points-of-no-return#pnr-1) and [downgrading](/recovery/downgrade).
→ [catalogue entry](#stick-not-recognised)

### Boot loop or half-dead interface after tweaking

The firmware flashed fine. Then a tweak package ran, and the unit sticks on the logo or loops, or comes up
without touch and with a knob that cannot select<SourceCite ids="F-02,F-06" />. The known causes are:

- v56-era packages run on v70, Ameridan's AIO 1.51 above all;
- the community Android Auto tweak layered over the official one;
- "System Restore" in the AIO app;
- the Speedometer app<SourceCite ids="F-02,F-06,F-54a,A-04" />.

Remove tweaks two or three at a time, or run `MazdaToFiatV70AIO` again. Re-flashing v70 also works, **but
only if the diagnostic screen still opens**, because that is where a flash starts. **Two 124s whose
diagnostic screen did not open ended up needing a used replacement unit**<SourceCite ids="A-04,F-06" />.
[Step 3](/procedure/rebrand#never-run-v56-era-packages-on-v70) says it before you get here.
→ [catalogue entry](#boot-loop-after-tweaks)

### Navigation shows only a compass

**This is expected on Mazda firmware.** It is not a fault in the flash. The Fiat navigation card's
licence is tied to a Fiat VIN, and Mazda's firmware checks for a Mazda one<SourceCite ids="F-43,F-42" />.
[What you gain and lose](/guide/what-changes#why-navigation-breaks-—-and-why-it-is-not-a-fault) explains
it. The fix is the navigation restore in `MazdaToFiatV70AIO`, which needs one of the routes in
[step 3](/procedure/rebrand)<SourceCite ids="F-43,F-13" />.
→ [catalogue entry](#nav-shows-compass)

### The rebranding tool's dialog never appears

You plugged in the `MazdaToFiatV70AIO` stick and nothing happened. On the ID7 route, the cause is ID7
itself: it never took, or a later update removed it. The install gives no reliable confirmation, and
70.00.335 and later delete it<SourceCite ids="F-01,F-29,F-54b" />. Before concluding that, rule out
the stick. When ID7's own installer did nothing, owners got it to run with a small 1–2 GB stick
formatted on Windows<SourceCite ids="B-05" />, and the same rules apply to this one.

If ID7 is gone, the tool can still run without it, through the
[mp3 method](/procedure/rebrand#mp3-method) or the [serial console](/procedure/rebrand#serial-console).

If a message appears and says *"PLEASE UPDATE YOUR CMU FW TO VERSION 70"*, the tool did run but refused
your build. It also renamed itself to `_tweaks.sh` on the stick. Step 3 covers
[what to do then](/procedure/rebrand#the-seven-questions-the-tool-asks).
→ [catalogue entry](#tweaks-no-longer-autorun)

## Things that are not faults

- **A Mazda logo flashing briefly before the Fiat or Abarth animation**, once the tool has run. This is
  normal<SourceCite ids="B-01" />.
- **A slow first boot after the flash, or a "Please restart" message.** Do what
  [step 2](/procedure/flash) says: switch the ignition off, and do not start the
  engine<SourceCite ids="F-49" />.
- **USB ports or CarPlay not answering straight after the hardware install.** Several of these cleared on
  their own, as [step 4](/procedure/hardware#things-that-are-not-faults) lists.
- **No touchscreen inside Android Auto.** Mazda designed it that way on this firmware. The full list of
  what stays as it is is on [step 5](/procedure/verify#what-stays-as-it-is).

## The full catalogue

All {{ FAILURES.length }} failure modes this project has found reported, each with what caused it, what
fixed it and the sources. Choosing a phase narrows the list. Without JavaScript, every entry is shown.

<SymptomTree />

## When nothing here fits

A dealer will not repair the unit. **A dealer replaces it**, and a Mazda dealer's system holds only the
newest firmware, which closes doors this site keeps open<SourceCite ids="F-19,F-04,F-13" />.
[Risks](/guide/risks#what-recovery-actually-costs) sets out what each recovery route costs.

[Downgrading](/recovery/downgrade) · [recovering a bricked unit](/recovery/brick) ·
[2 · Flash the firmware](/procedure/flash)
