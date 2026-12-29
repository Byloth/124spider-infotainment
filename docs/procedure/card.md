---
title: Card for the car
description: "One printed sheet to follow in the car while flashing a 124 Spider: the steps in short, the pedal times to tick, and when not to switch off."
aside: false
prev: false
next: false
---

# Card for the car

One sheet per kind of flash, to print and keep on your knees. It is [step 2](/procedure/flash) in short, for somebody who
has already read it. Mazda's own procedure has a one-page version for the same reason.

The numbers are those of the full page.

- **The two-file flash** is for [most routes](/procedure/flash#which-flash-your-route-does): 70.00.100A, failsafe and
  reinstall.
- **The single-file flash with a console** is for 70.00.335 and 352, and for a downgrade from 70.00.367.

::: warning Nothing here has been tested on a car by this project
The card leaves out the reasons, the sources and the doubtful cases. Do not use it on its own.
:::

<section class="sheet">

## Two-file flash · 70.00.100A

<p class="fill">Market: NA / EU / ADR <span>Version before:</span> <span>Date:</span></p>

**Before.** ☐ charger on, bonnet open ☐ **original** USB hub fitted ☐ the stick and the spare, hashes checked on both
☐ phones un-paired, SD card out, nothing plugged in ☐ ROOM fuse found: **F26**, engine compartment ☐ a timer that is not
this phone ☐ an hour with nobody needing the car

| Step | Do |
| --- | --- |
| 1–3 | Ignition off. START once, **no pedal**. Radio on AM or FM |
| 4–5 | Hold **Music + Favorites + Mute**. 3, ENTER, CLEAR. 2, ENTER, CLEAR, EXIT |
| 6–7 | Ignition off: START twice, no pedal. Doors shut, lock, keys 5 m away, 3 minutes. Unlock, START once, no pedal |
| 8–10 | Stick in. Music + Favorites + Mute. **99**, ENTER |
| 11 | **Search.** Are **both** packages listed, both 70.00.100? If not, switch off: nothing has changed yet |
| 12–13 | **PEDAL.** *Fail Safe Package*, Install. About 8 minutes. From here, **do not switch off** |
| 14–15 | OK. **PEDAL.** Go straight on |
| 16 | Music + Favorites + Mute. 99, ENTER, Search |
| 17–18 | **PEDAL.** *Reinstallation Package*, Install. Black, white, then a bar: 27 to 40 minutes. **PEDAL every 20 minutes** |
| 19 | "Please restart": do **not** start the engine. Ignition off, no pedal |
| 20–21 | Stick out. Lock, keys 5 m away, 3 minutes. Unlock, START once, wait 1 minute |
| 22–23 | Settings → System → About: **70.00.100** and your market. Ignition off. SD card stays out until step 3 is done |

**Pedal** (clutch, or brake on an automatic; press and release; never START). Write the time of each press:

| Step 12 | Step 15 | Step 17 | + 20 min | + 20 min | + 20 min |
| --- | --- | --- | --- | --- | --- |
| &nbsp; | | | | | |

<div class="stop">

**It stops, and no bar has appeared: DO NOT SWITCH OFF.** Pedal now, then every 20 minutes. Black or white screen, or
"Preparing to update": wait up to 20 minutes, stick in, then try 99 again. Error, or no package listed: **the spare stick**, Music + Favorites + Mute, 99, Search, the
same package, Install. Still no: stay powered while somebody else prepares another stick.

**The bar appeared, then froze or went white.** A pause of several minutes is normal. After that, Mazda's recovery: ignition
off · screen black · stick out · ROOM fuse out for 1 minute, back in · ACC only · the update screen appears · stick in · it
starts again.

</div>

<p class="address">Not tested on a car by this project. Read the whole page first:
<strong>byloth.github.io/124spider-infotainment/procedure/flash</strong></p>

</section>

<section class="sheet">

## Single-file flash with a console · 70.00.335C or 352B

<p class="fill">Market: NA / EU / ADR <span>Version before:</span> <span>Date:</span></p>

**Before.** ☐ everything on the other card's list ☐ the stick: `update.up` **and** the `XX` folder ☐ the spare: the same,
checked ☐ the tool stick ☐ console wired; **Enter brings up a login prompt** ☐ the command below is ready to
paste

| Step | Do |
| --- | --- |
| 3 | START once, **no pedal**. Radio on AM or FM. Hold **Music + Favorites + Mute**. 3, ENTER, CLEAR. 2, ENTER, CLEAR, EXIT |
| | Ignition off: START twice, no pedal. Doors shut, lock, keys 5 m away, 3 minutes. Unlock, START once, no pedal |
| | Stick in. Music + Favorites + Mute. **99**, ENTER, **Search**. *Update Package* listed? If not, switch off: nothing has changed yet |
| 4 | **PEDAL.** *Update Package*, Update. From here, **do not switch off** |
| 5 | **PEDAL every 20 minutes** until the update is complete and the console stops |
| 6 | Enter in the console. **Before any restart**, paste the command. Errors are expected. Wait 1 minute |
| 7 | ACC off and on. Ignition off, stick out. Lock, keys 5 m away, 3 minutes. Unlock, START once. About shows 70.00.**335** or **352** |
| 8 | Tool stick in, radio on FM. **Any dialog at all means ID7 is in** |
| 9 | No dialog: in the console, log in as `cmu`, password `jci`, and run `sh /mnt/data_persist/dev/bin/autorun` |
| 10 | Only when a dialog has appeared: disconnect the wires, refit the unit |

```sh
cp -r /mnt/sd*/XX/* /mnt/data_persist/dev/bin/; chmod +x /mnt/data_persist/dev/bin/autorun; /mnt/data_persist/dev/bin/autorun
```

**Pedal** (clutch, or brake on an automatic; press and release; never START). Write the time of each press:

| Step 4 | + 20 min | + 20 min | + 20 min | + 20 min |
| --- | --- | --- | --- | --- |
| &nbsp; | | | | |

<div class="stop">

**It stops, and no bar has appeared: DO NOT SWITCH OFF.** Pedal now, then every 20 minutes. Black or white screen, or
"Preparing to update": wait up to 20 minutes, stick in, then try 99 again. Error, or no package listed: **the spare stick**, Music + Favorites + Mute, 99, Search,
Update. Still no: stay powered while somebody else prepares another stick.

**The bar appeared, then froze or went white.** A pause of several minutes is normal. After that, Mazda's recovery: ignition
off · screen black · stick out · ROOM fuse (**F26**, engine compartment) out for 1 minute, back in · ACC only · the update
screen appears · stick in · it starts again.

</div>

<p class="address">Not tested on a car by this project. Read the whole page first:
<strong>byloth.github.io/124spider-infotainment/procedure/serial</strong></p>

</section>

<style lang="scss" scoped>
.sheet
{
    margin-top: 32px;
    padding: 24px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 12px;
}

.sheet h2 { margin-top: 0; padding-top: 0; border-top: 0; }

.sheet td:first-child { white-space: nowrap; font-weight: 600; }

.fill { display: flex; flex-wrap: wrap; gap: 8px 24px; }
.fill span { flex: 1 1 160px; border-bottom: 1px solid var(--vp-c-text-3); }

.stop { padding: 4px 16px; border: 2px solid var(--vp-c-danger-1); border-radius: 8px; }
.address { font-size: 14px; }

@media print
{
    // One sheet of paper each, and nothing else: the introduction is for the screen.
    h1, h1 ~ p, h1 ~ ul, h1 ~ .custom-block { display: none; }

    .sheet
    {
        margin: 0;
        padding: 0;
        border: 0;
        font-size: 14px;
        line-height: 1.4;
        break-inside: avoid;
    }

    .sheet + .sheet { break-before: page; }
    .sheet h2 { margin: 0 0 6px; font-size: 18px; line-height: 1.3; }
    .sheet :is(p, table) { margin: 6px 0; line-height: 1.4; }
    .sheet :is(th, td) { padding: 5px 8px; font-size: 14px; line-height: 1.35; }
    .sheet :deep(div[class*="language-"]) { margin: 6px 0; padding: 0; }
    .sheet :deep(pre) { padding: 6px 0; }
    .stop { padding: 0 10px; }
}
</style>
