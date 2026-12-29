---
title: Recovering a bricked unit
description: How owners have brought a bricked infotainment unit back with a flash programmer on the bench, and when to buy another one instead.
---

<script lang="ts" setup>
import SourceCite from "@theme/components/SourceCite.vue";
import StepChecklist from "@theme/components/StepChecklist.vue";
import NorLayout from "@theme/components/diagrams/NorLayout.vue";
</script>

# Recovering a bricked unit

::: danger If your screen still works, do not switch off
Go to [the bar has not appeared: stay powered](/procedure/flash#before-the-bar) on step 2. Switching the car
off is what turns a stuck update into a black screen.
:::

If the screen already stays black, leaving the car off loses nothing more, so do not hurry. (That is
reasoning from how the unit starts, not a report.)

::: warning Nothing here has been tested on a car by this project
This page puts together what owners have written about doing it. Many have succeeded, some have not. Read all of it
before you open anything.
:::

## Is it this fault?

This page is for a unit that went black **during or just after a firmware flash**: black screen, the radio or the last
audio source still playing, knob and touchscreen dead<SourceCite ids="F-19,F-22,F-37" />. If no flash was under way, go
back to [troubleshooting](/recovery/): a black screen has other causes, and they do not need this.

**Do not use the programmer method on a unit that was delivered with 74.x firmware.** Owners who have done it on others
warn that it destroys those, and one puts the limit at 70.00.335 from the factory<SourceCite ids="F-19" /> ⚠️. No 124 left
the factory so, but a replacement unit can have.

## What happened

The unit starts from a small memory chip of its own, separate from the main storage. The failsafe package rewrites that
chip. The reinstall package then rewrites the operating system to match. If the power goes in between, the chip tells
the unit to start a system that does not match it any more, and it starts nothing<SourceCite ids="F-19,F-38a" />. The radio
goes on because it is a separate module.

One byte on that chip decides what the unit starts. Normally it reads `FF`, for "the operating system". Changed to `00`,
it means "the updater", which asks for a USB stick and finishes the job<SourceCite ids="F-38b,F-62" />.

<NorLayout />

## What does not work

Owners have tried all of these, and none brings the unit back: the **Nav + Back + Mute** reset, pulling the **ROOM
fuse**, disconnecting the **battery**, putting the stick in and waiting<SourceCite ids="F-19,F-35,F-37" />.

## Two ways out

| Way out | Cost | What it takes |
| --- | --- | --- |
| **A flash programmer** | under €50 | The unit comes out of the car and is opened. You clip onto the chip, change the byte, and the unit finishes the update from USB. No soldering, but a steady hand and some patience with cheap tools |
| **A used unit** | €190–600; from $125 in the US | Any Mazda unit of this generation, from any model. They are not locked to a car<SourceCite ids="F-23,A-04" /> |

A dealer will replace the unit, for €1000–1500, and will not repair it<SourceCite ids="F-23" />. If the programmer method
fails you can still buy a unit, so it is usually tried first.

The person who found out how this byte works begins the page about it with *"Do not attempt this. There is a high risk that
you could permanently damage the device."*<SourceCite ids="F-38b" /> With a unit that is already dead there is less to
lose, but do not do it to a working one.

## With a flash programmer

### What you need

- **A CH341A programmer** and a **SOIC16 test clip** with its 16-to-8-pin adapter. A Raspberry Pi with `flashrom` works
  too, and has worked where a CH341A did not<SourceCite ids="F-19" />.
- **3.3 V on the data lines, measured with a multimeter.** The chip is a 3.3 V part. Many CH341A boards have a jumper that
  switches the supply to 3.3 V and still put **5 V on the data lines**. That corrupts what is written, and can kill the
  chip. The usual cure is to cut one track on the board and add a jumper<SourceCite ids="F-19" />.
- **Screwdrivers**: a 10 mm socket, a Phillips, and a T20 Torx for the unit's case<SourceCite ids="F-03,F-19" />.
- **A computer** with the programmer's software (version 1.18 is the one the write-ups use) and a hex editor.
- **A USB stick** prepared as in [step 1](/procedure/prepare#the-usb-stick), with **only the reinstall file that matches the
  failsafe you installed**. If your unit died during a single-file update (70.00.335 or later), no source settles which file
  it needs ❓: one owner whose 335C update had failed got nowhere with three different images<SourceCite ids="F-19" />. The updater takes the first reinstall file it finds, even if it is the wrong
  version<SourceCite ids="F-19,F-27" />.

### Take the unit out

1. Disconnect the battery and remove the trim down to the head unit, as in [step 4](/procedure/hardware#the-removal-order).
   One 124 owner did it **without taking the lower console apart**<SourceCite ids="F-03" />.
2. Undo the one 10 mm bolt, pull the unit back, and unplug it. The connectors are delicate: do not pull on the wires.
3. On a table, unplug the screen and take off the **bottom** cover (T20). Handle the screen as little as
   possible<SourceCite ids="F-03" />.
4. Find the chip on the underside of the board: 16 legs, marked **`MX25L6445E`** on European units, or Spansion
   **`S25FL064`** on American and early ones<SourceCite ids="F-19,F-40" />.

### Read it first, and prove the copy

5. Fit the clip. The coloured wire goes to the **dot** on the chip, which marks pin 1. Check the same on the adapter. The
   wrong way round it simply does not work<SourceCite ids="F-03" />.
6. Connect the programmer and let the software detect the chip. It often says `MX25L6405D`: that is fine, the size is the
   same<SourceCite ids="F-19" />.
7. **Read the chip, twice, and compare the two files.** They must be identical, 8 MB long, and **not blank** (not all `FF`).
   One owner saved an empty file through a badly seated clip, erased the chip, and had no way back<SourceCite ids="F-19" />.
   Keep a copy somewhere safe.
8. In the hex editor, look at offset **`0x010000`** (65536 in decimal).
   - **`FF`** is what you expect. Go on.
   - **`00` already**: writing it again changes nothing. The fault is something else. Stop here, and see
     [when it does not work](#when-it-does-not-work).

::: danger The offset has four zeros
`0x010000`, not `0x01000`. One post about a 124 has it one zero short, and the unit it describes ended in a restart
loop<SourceCite ids="F-03" /> ⚠️.
:::

### Change it, and prove that too

9. In a **copy** of the file, change the byte at `0x010000` from `FF` to `00`. Several write-ups change the whole row of
   sixteen, which works as well<SourceCite ids="F-19,F-03" />. Change nothing else.
10. **Erase** the chip, run the **blank check**, **write** the changed file, then **verify**. Do it in that order, one step at a
    time: a chip that was not erased cannot be written<SourceCite ids="F-19,F-40" />. Writing takes about five minutes.
11. Read the chip once more and check that `0x010000` is `00`. **Only then** put the unit back together.

### Let it finish

12. Refit the unit and its plugs, the original USB hub included, and reconnect the battery and the **charger**.
13. Go to ACC. The screen should come on with an update failure message, asking for a stick<SourceCite ids="F-03,F-19" />.
14. Plug in the stick. The unit finds the file and installs it, in 20 to 40 minutes. **This is a full flash: the
    [pedal rule](/procedure/flash#the-pedal-rule) applies, and you must not switch off.**
15. When it is done, go on from [Finish](/procedure/flash#finish) on step 2. The unit is on Mazda's firmware, without the
    branding: [step 3](/procedure/rebrand) is next.

<StepChecklist id="recovery-brick" :items="[
  'Black during or after a flash; the unit was not delivered with 74.x',
  '3.3 V measured on the data lines, not only on the supply',
  'Chip read twice: files identical, 8 MB, not blank; a copy kept safe',
  'Byte at 0x010000 was FF',
  'Erased, blank-checked, written and verified; 0x010000 now reads 00',
  'Stick holds only the reinstall that matches the failsafe',
  'Charger connected; pedal every 20 minutes until the update has finished'
]" />

## When it does not work {#when-it-does-not-work}

| What happens | What the reports say |
| --- | --- |
| The chip is not detected, or reads as blank | Nearly always the clip. Take it off, clean the legs, put it back<SourceCite ids="F-19,F-03" /> |
| "Write timeout" | Seat the clip again; erase first; check for 5 V on the data lines. Some owners got through only with a Raspberry Pi<SourceCite ids="F-19" /> |
| It was the **failsafe** that was interrupted, not the reinstall | The chip itself may be half written, and one byte is not enough. It then needs a complete image of the same version. Owners share such files; **this project holds none and has verified none**. They also overwrite your unit's own settings<SourceCite ids="F-19" /> ⚠️ |
| Still black, or restarting every 45 seconds | It does not always work: at least three owners did not get their unit back<SourceCite ids="F-03,F-19,F-34" />. A unit that shows no sign of life over a serial console either has probably failed as hardware |

**A unit that restarts for ever at 2 %** is a related case. One 124 owner got nowhere with other sticks or a serial
console, and was told that only the chip was left<SourceCite ids="F-63" />. The owner bought another unit instead, so
whether this method cures it is not known ❓.

The same method has also cured a unit stuck in a **boot loop after tweaks**, on a 124<SourceCite ids="F-03" />. There it is the
last thing to try before a replacement.

## With another unit

Units from other Mazda models work in a 124: a Mazda3 one with part number `BJS7669C0K` is documented
working<SourceCite ids="A-24" />. Before you buy:

- **The part number.** Reports disagree ❓: one experienced owner first advised matching it, last letter aside, and after
  many tests wrote that a unit from any model works<SourceCite ids="F-63,F-23" />. A match is the cautious choice.
- **Ask which firmware is on it.** A unit still on 56.x is the best find: it takes the [easy route](/procedure/). If you
  have already fitted the CarPlay hub, the unit must be on **70.00.021 or later** to drive it<SourceCite ids="F-23" />.
- **The navigation SD card** is tied to the car and the unit it was first used with<SourceCite ids="F-33" />. ❓ No source says
  what happens to it on a 124 with another unit.
- It will be a Mazda on the outside until [step 3](/procedure/rebrand).

---

**Related:** [troubleshooting](/recovery/) · [downgrading](/recovery/downgrade) ·
[2 · Flash the firmware](/procedure/flash) · [risks](/guide/risks)
