---
title: The serial console
description: Wire a serial console to the 124 Spider's infotainment unit and install ID7 over it, on firmware 70.00.335 or 352 and on 59 to 70.00.100.
# Not a step: most readers never need it.
prev: false
next: false
---

<script lang="ts" setup>
import SourceCite from "@theme/components/SourceCite.vue";
import TickSteps from "@theme/components/TickSteps.vue";
</script>

# The serial console

This page is for two kinds of car. Every other reader can skip it.

- **70.00.335 or 352, or 367 going down:** ID7 can only be put back over a serial console, at the end of a flash. The whole sequence is
  [below](#on-70-00-335-or-352), in one piece.
- **59.00.502 to 70.00.100, without ID7:** the serial console is the older way in. It still works<SourceCite ids="C2-08,C2-10" />,
  but it is much more work than the [mp3 method](/procedure/rebrand#mp3-method). Treat it as the
  [fallback](#on-59-00-502-to-70-00-100).

Either way it ends with ID7 on the car. Read [what ID7 leaves behind](/security/) first.

::: warning Nothing here has been tested on a car by this project
Every step in this procedure is a synthesis of community reports and Mazda's own documents. Where a step
rests on a single report it is marked: ⚠️ one report, or unconfirmed; ❓ the sources disagree.
:::

::: danger The canonical guide for this is on a hijacked domain
Old guides and forum posts send you to `mazdatweaks.com/serial/`. That address now serves a scam site.
[Old guides and dead links](/security/link-safety) has the details. Do not follow the link, and do not
download anything from that domain. The wiring below comes from a surviving 124-specific write-up<SourceCite ids="F-51" />.
:::

## What you need

- A CP2102 USB-to-serial adapter with **3.3 V** signals (an owner's warning about the others: *"5V variants - not
  good"* ⚠️<SourceCite ids="C2-10" />).
- **Insulated, solid-core** wire, and a multimeter.
- A 10 mm socket with an extension, and trim tools.
- A computer with a terminal program (PuTTY or SecureCRT).
- A stick with the scripts for your case, described in its section.

::: danger A bare wire destroyed an adapter and the unit's serial port
One 124 owner's transmit wire touched the unit's metal case. The adapter burned out, and the unit's
serial port no longer answered<SourceCite ids="F-60" /> (⚠️ read only as a search snippet). Use insulated solid-core wire,
and check the connections with a multimeter before you power anything.
:::

## Wire it and test it {#wire-it}

<TickSteps id="serial-wire">

1. **Get to the back of the unit.** Remove the centre panel with the hazard switch, then the unit's 10 mm
   bolt, and slide the unit out far enough to reach its connectors<SourceCite ids="F-51" />.
   [Step 4](/procedure/hardware) has the trim in order.
2. **Wire three connections** on the unit's main power connector: the adapter's **RX to pin 2S**, its
   **TX to pin 2T**, and **ground** to the unit's metal case, for example wedged under a slightly
   loosened case screw. Each wire goes about an inch into the connector<SourceCite ids="F-51" />.
3. **Open the console**: the adapter's COM port, **115200 baud**, 8 data bits, no parity, 1 stop bit. Text
   should scroll even with the car off. If the console stays silent, check
   that RX and TX are not swapped: 2S is the pin the **unit** sends on, so it goes to the adapter's
   RX<SourceCite ids="F-51,F-62" />.
4. **Test the other direction.** Press Enter. The unit must answer with a **login prompt**. Text scrolling by only proves
   that the unit can talk to you. The prompt proves that it hears you, and everything below depends on
   that<SourceCite ids="C2-18" />.

</TickSteps>

## On 70.00.335 or 352: put ID7 v2 back during a flash {#on-70-00-335-or-352}

These builds have deleted ID7 and the serial passwords. The only window in which ID7 v2 can be put back is **the end of
a flash, before the first restart**<SourceCite ids="C2-11,C2-14" />. So you re-flash 70.00.335 or 352 for your market, a
single file, with the console attached. A flash to 70.00.100 has [the same window](#at-70-00-100), on less evidence.

[Step 3](/procedure/rebrand#id7-v2) lists two lighter things to try first.

**On the stick**, side by side at its root: `cmu150_<MARKET>_70.00.352B_update.up` (or `…_70.00.335C_update.up`) and the
`XX` folder from `ID7_Recovery_XX.zip`<SourceCite ids="C2-09" />. **On a spare stick**: exactly the
same, because [step 2](/procedure/flash#before-the-bar) may need it. **On a third, the tool stick**: the contents of
`MazdaToFiatV70AIO.zip`, for the test at the end.

<TickSteps id="serial-v2">

1. Finish [step 1](/procedure/prepare): charger, phones, SD card, fault codes. Read
   [step 2](/procedure/flash), because this is a full flash and its pedal rule applies.
2. [Wire the console and test it](#wire-it) in both directions. ❓ The sources disagree on whether the login itself still
   works on these builds<SourceCite ids="C2-10,C2-14" />. It does not matter here: the paste does not need it.
3. Follow Mazda's procedure from [Wake the unit](/procedure/flash#wake-the-unit-and-clear-the-fault-codes) to **99** and
   **Search**. There is no failsafe: **Update Package** is the only entry<SourceCite ids="F-49" />.
4. **Press and release the pedal, start the 20-minute timer**, then select **Update Package** and **Update**. If the update
   does not start, [stay powered](/procedure/flash#before-the-bar).
5. Keep pressing the pedal every 20 minutes. When the update is complete, the text in the console stops.
6. Press Enter in the console. **Before switching anything off or restarting**, paste this<SourceCite ids="C2-09,C2-11" />:

   ```sh
   cp -r /mnt/sd*/XX/* /mnt/data_persist/dev/bin/; chmod +x /mnt/data_persist/dev/bin/autorun; /mnt/data_persist/dev/bin/autorun
   ```

7. Error messages are expected<SourceCite ids="C2-09" />. After a minute, turn ACC off and on again, then finish the flash
   from [Finish](/procedure/flash#finish).
8. **Test it before you close the dash.** Plug in the tool stick, in ACC with the audio source on FM. The rebranding tool
   refuses your build without [its edit](/procedure/rebrand#id7-v2), but any dialog at all proves that ID7 runs.
9. **If nothing appears**, keep the console open, try to log in as `cmu` with the password `jci`, and
   run<SourceCite ids="C2-09" />:

   ```sh
   sh /mnt/data_persist/dev/bin/autorun
   ```

10. When a dialog has appeared, disconnect the wires and refit the unit. Go on to [step 3](/procedure/rebrand#id7-v2).

</TickSteps>

This has to be repeated after **every** later flash, because each one deletes ID7 v2 again<SourceCite ids="C2-11" />.

### The same window at 70.00.100 ⚠️ {#at-70-00-100}

Flashing down to 70.00.100 over USB does not bring the tweaks back by itself<SourceCite ids="A-03" />, and the ordinary
serial login no longer works there either. But one experienced owner of another Mazda reports that **pasting the ID7
command right after the 70.00.100 reinstall has finished, before the restart, "works and you can install tweaks
afterwards"**<SourceCite ids="C2-11" />. One 124 owner whose car had been taken to 70.00.367 planned exactly this, and wrote
later that the car was on 70.00.100 with the Fiat branding and USB access back<SourceCite ids="A-03" />. That post does not
describe the steps.

What speaks for it: this project holds the [70.00.100A files](/firmware/obtaining) for every market, with published hashes,
while for 335 and 352 it holds none; and the rebranding tool runs there without an edit. What speaks against it: it is
the [two-file flash](/procedure/flash#the-two-file-flash), with its dangerous stretch in the middle, and nobody has
written it down step by step.

The differences from the sequence above: the two 70.00.100A files instead of the `update.up`, with the `XX` folder beside
them, installed
[failsafe first](/recovery/downgrade#which-file-first), and the paste at the end of the **second** file. The report says "with
the old ID7 files", which should be the ones described [below](#on-59-00-502-to-70-00-100), not the `ID7_Recovery_XX` pack.

## On 59.00.502 to 70.00.100: install ID7 {#on-59-00-502-to-70-00-100}

Do this after the flash to 70.00.100. **On the stick**: an `XX` folder with the ID7 recovery scripts, as MZD-AIO 2.7.9 or
later makes it: **Autorun & Recovery**, with "Recovery Via Serial Connection" and "Install ID_7 Recovery Scripts Pack"
ticked<SourceCite ids="F-51" />. Use MZD-AIO with the computer offline: it often starts only then, and
[some of its links now lead to strangers](/security/link-safety#mzd-aio). Do not mix its contents with the
`ID7_Recovery_XX` pack<SourceCite ids="C2-10" />.

<TickSteps id="serial-v1">

1. [Wire the console and test it](#wire-it) in both directions.
2. Plug in the stick with the `XX` folder. Press START once without the pedals to reach ACC.
3. Reboot the unit by holding **Nav + Mute** for 10 seconds or more. Press Enter in the console. At
   `login`, type **`user`**, then the password **`jci`**. The text scrolls so fast that you cannot see
   your typing. Paste rather than type<SourceCite ids="F-51,C2-08" />.
4. Paste this and press Enter<SourceCite ids="F-51" />:

   ```sh
   cp -r /mnt/sd*/XX/* /mnt/data_persist/dev/bin/; chmod +x /mnt/data_persist/dev/bin/autorun; /mnt/data_persist/dev/bin/autorun
   ```

5. Remove the stick and switch off. Close the doors, lock the car, and leave it for a few minutes. One 124 owner's unit ignored
   every stick until the car had been shut down like this<SourceCite ids="A-01" />. **ID7 is now installed.** From here the rebranding tool runs from a plain USB stick,
   as in [step 3](/procedure/rebrand#with-id7).
6. When the tool has run, disconnect the three wires, slide the unit back, and refit the bolt and trim.

</TickSteps>

---

**Related:** [2 · Flash](/procedure/flash) · [3 · Restore branding and navigation](/procedure/rebrand) ·
[what the tweaks leave on your car](/security/) · [old guides and dead links](/security/link-safety)
