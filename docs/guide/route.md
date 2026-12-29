---
title: Which route is mine?
description: Answer three questions about your 124 Spider and find which of the four upgrade routes is yours, with its steps to print.
---

<script lang="ts" setup>
import RouteWizard from "@theme/components/RouteWizard.vue";
import RouteBranch from "@theme/components/RouteBranch.vue";
import GlossaryTip from "@theme/components/GlossaryTip.vue";
import SourceCite from "@theme/components/SourceCite.vue";
</script>

# Which route is mine?

There are four routes through this upgrade, and which one is yours is decided entirely by where your car
starts — its firmware version, and whether <GlossaryTip term="ID7" /> is already installed. They are not interchangeable, and
none of them is the "normal" one: the right route for a 56.x car is the wrong route for a 74.x car and
vice versa.

Answer the questions below and the wizard names your route and lists the files you need. **Everything the
wizard tells you is also in the static table further down** — every route, nothing hidden — so this page
is complete even with scripting disabled.

<RouteWizard />

## The four routes

This is the whole map. Find the row that matches where your car is now; the wizard above just does this
lookup for you and fills in your market's filenames.

| Route | Your car is on | ID7 already installed? | The catch | Start at |
| --- | --- | --- | --- | --- |
| **Install ID7 from USB, then flash** | 56.00.521 / 530 (any build below 59.00.502) | Not needed — you install it now | The easy path, but only open at the very start | [Prepare](/procedure/prepare) |
| **ID7 is already there: flash, then rebrand from USB** | 59.00.502–70.00.150, ID7 *certainly* installed | Yes, and it survives the flash | Only if you are sure. ⚠️ On 70.00.110–150 no source says how tweaks behave | [Prepare](/procedure/prepare), without the ID7 install |
| **Flash first, then the mp3 method (or serial)** | 59.00.502–70.00.150, no ID7 | No, or not sure | Side-loading is already closed; you regain access after the flash. ⚠️ Same doubt on 70.00.110–150 | [Prepare](/procedure/prepare) |
| **Already on 70.00.100** | 70.00.100 | Either | Nothing to flash. With ID7 the tool runs from USB, without it through the mp3 method | [Restore branding](/procedure/rebrand) |
| **Serial console during the flash** | 70.00.335 / 352 | Wiped by the firmware | Needs a serial adapter and the dashboard apart; repeat after every flash | [Choose your route](/procedure/) |
| **The mp3 method only** | 70.00.367 / 74.x | Gone | On 74.x the only way in; on 367 a downgrade also reopens serial. Outside a couple of builds the evidence is thin | [Choose your route](/procedure/) |

If your car is on **56.x with ID7 already installed**, you are still on the first route — ID7 being
present just means that step is already done. A build that is not in the table is one no source mentions: check the
number, then see [the matrix](/firmware/). If you are on **Fiat 59.00.562/563**, note the
[few reports of the first flash](/guide/eligibility#from-59-00-563) before committing.

## Each route in detail

The block that matches your car is marked below; the others stay fully readable, so you can see
what you were *not* given. Each carries a short summary you can copy and take to the car.

<RouteBranch :routes="['id7-from-usb']">

For cars on **56.00.521 / 530** (or any build below 59.00.502). USB side-loading still works here, so you
install ID7 from a stick *first* — that is what keeps tweak access alive across the flash — then flash
70.00.100A and rebrand<SourceCite ids="B-01" />. It is the simplest route, and it is only available if you
have not already flashed past 59.00.502. ID7 leaves three root accounts and an open firewall on the car; understand
[what it leaves behind](/security/) before installing it.

```
Route: Install ID7 from USB, then flash
Car on: 56.00.521 / 530 (or any build below 59.00.502)
Steps: install ID7 from USB → flash 70.00.100A (failsafe, then reinstall) → run MazdaToFiatV70AIO → restore nav
Files (your region): autorun_copy_to_usb.zip (ID7), cmu150_<REGION>_70.00.100A_failsafe.up + _reinstall.up,
  MazdaToFiatV70AIO.zip
Bring: a second stick with the same two firmware files, a battery charger, Mazda's printed procedure
Watch: once the failsafe is in, never switch off until the reinstall has finished; ID7 leaves a way into the car over the network
```

</RouteBranch>

<RouteBranch :routes="['serial-or-mp3']">

For cars on **59.00.502 through 70.00.150 without ID7** — including Fiat's own 59.00.524/562/563. Plain
USB side-loading is already gone, so you flash 70.00.100A first and regain tweak access afterwards, either
with the mp3 method (leaves nothing behind) or a serial console (dashboard apart)<SourceCite ids="B-01" />.
If you are starting from Fiat 59.00.562/563, the very first flash has [few
reports](/guide/eligibility#from-59-00-563) ⚠️.

```
Route: Flash first, then the mp3 method (or serial)
Car on: 59.00.502–70.00.150, no ID7 (includes Fiat 59.00.524/562/563)
Steps: flash 70.00.100A (failsafe, then reinstall) → run the mp3 method (or serial) → run MazdaToFiatV70AIO → restore nav
Files (your region): cmu150_<REGION>_70.00.100A_failsafe.up + _reinstall.up, MazdaToFiatV70AIO.zip, the mzd-connect-1-root payload
Bring: a USB keyboard, a second stick with the same two firmware files, a battery charger, Mazda's printed procedure
Watch: once the failsafe is in, never switch off until the reinstall has finished; from Fiat 59.00.562/563 the first flash has few reports;
  on the diagnostic screen never touch DISPLAY TOGGLE
```

</RouteBranch>

<RouteBranch :routes="['id7v2-serial']">

For cars on **70.00.335 / 352**, where the firmware has already deleted ID7 and the serial credentials.
The only classic way in is to attach a serial console *during* the flash and paste the ID7 v2 commands
before the first reboot — and to repeat that after **every** later flash, because each one wipes it
again<SourceCite ids="C2-11,C2-14" />. Two lighter attempts come first in cost and last in evidence: the mp3 method on
the build you have, and a downgrade to 70.00.100 with the mp3 method there. [Step 3](/procedure/rebrand#id7-v2) has
both. A fourth, a flash to 70.00.100 with ID7 pasted at its end, is on [the serial page](/procedure/serial#at-70-00-100) ⚠️.

```
Route: Serial console during the flash
Car on: 70.00.335 / 352
Steps: open the dashboard for serial access → test the console both ways → re-flash 335 or 352 → paste ID7 v2 before the first reboot → run MazdaToFiatV70AIO
Files (your region): ONE file, cmu150_<REGION>_70.00.352B_update.up or _70.00.335C_update.up; ID7_Recovery_XX.zip; MazdaToFiatV70AIO.zip
The 70.00.100A pair is for the other ways only: flashed by USB alone, it does not give USB tweaks back
Watch: ID7 v2 must be re-applied after every flash; serial means taking the dash apart; the tool needs one edit (step 3)
```

</RouteBranch>

<RouteBranch :routes="['mp3-only']">

For cars on **70.00.367 or the 74.x line**, where serial login is gone. On 74.x the mp3 method is the only reported
way in. On 70.00.367 there is a second one, a USB downgrade to 352 or 335 that reopens the serial route. The mp3
method is confirmed on 74.00.324 but **thin elsewhere** — single reports on 74.00.311 and 70.00.367 — so weigh it against [the evidence](/firmware/points-of-no-return) before
committing<SourceCite ids="C2-17,B-01" />. It leaves nothing behind, which is its one clear advantage.

```
Route: The mp3 method only
Car on: 70.00.367 / 74.x
Steps: prepare the mzd-connect-1-root payload + USB keyboard → open the terminal → edit and run MazdaToFiatV70AIO
Files: MazdaToFiatV70AIO.zip, the mzd-connect-1-root payload. No firmware: you do not flash anything
Only on 70.00.367, if you choose to go down: the 70.00.100A pair, or cmu150_<REGION>_70.00.352B_update.up (or 335C) + ID7_Recovery_XX.zip
74.00.310 and later: there is no USB road back to v70
Watch: evidence is thin outside 74.00.324; on the diagnostic screen never touch DISPLAY TOGGLE
```

</RouteBranch>

---

**Related:** [start here](/guide/) · [is my car eligible?](/guide/eligibility) ·
[points of no return](/firmware/points-of-no-return) · [what the tweaks leave on your car](/security/) ·
[choose your route in the procedure](/procedure/)
