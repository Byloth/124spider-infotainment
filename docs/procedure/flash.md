---
title: 2 · Flash the firmware
---

<script lang="ts" setup>
import FlashTimer from "@theme/components/FlashTimer.vue";
import RouteBranch from "@theme/components/RouteBranch.vue";
import SourceCite from "@theme/components/SourceCite.vue";
import StepChecklist from "@theme/components/StepChecklist.vue";
import FlashSequence from "@theme/components/diagrams/FlashSequence.vue";
</script>

# 2 · Flash the firmware

This is the step that can brick the unit. It is also the step with the best documentation, because it is
Mazda's own dealer procedure and Mazda has written it down in detail. This page explains that procedure
for a 124 owner working without a dealer. It covers the order of the two files, the one rule that
prevents the classic brick, what the car looks like when the flash has worked, and what to do when it has
not.

::: warning Nothing here has been tested on a car by this project
Every step in this procedure is a synthesis of community reports and Mazda's own documents. Where a step
rests on a single report it is marked as such. Read the whole of your route before you start, and treat
the tidy layout of these pages as presentation, not as proof that it works.
:::

**Mazda's procedure is the authority. This page is a commentary on it.** Have it printed and in the car:
[step 1](/procedure/prepare#print-mazdas-procedure) says which version<SourceCite ids="F-49,D-04" />. Where this page and Mazda's document seem to disagree,
stop and work out why before you go on.

## Before you start

This step assumes [step 1](/procedure/prepare) is finished. If you have come straight here, check each of
these first. Several of them cannot be put right once the flash has started.

- The car still has its **original USB hub**. The new CarPlay / Android Auto hub is fitted only in
  step 4, and Mazda's own instructions say the software cannot be updated through it<SourceCite ids="E-08,E-21" />.
- The stick is FAT32, formatted on Windows, has passed H2testw, and holds **only** the firmware files for
  your market. Every file has matched its hash.
- A **second stick**, prepared and checked in the same way, is in the car.
- Every phone is un-paired, in the car and on the phone. The navigation SD card and every other USB and
  AUX device are out.
- Existing tweaks are uninstalled, **except ID7**, and stored fault codes are cleared.
- A battery charger is connected, and the blower, rear defogger and lamps are off<SourceCite ids="F-50" />.
- If your route installs ID7 from USB, it is **already installed**. After this step that is no longer
  possible.
- You have an hour with nobody needing the car, and a phone or kitchen timer that is not this web page.

## Which flash your route does

Most routes flash the same thing: the two-file [70.00.100A](/firmware/#v70-00-100a) release for your market. Two routes differ.

| Route | Files on the stick | What you do in this step |
| --- | --- | --- |
| **Install ID7 from USB, then flash** | `…_70.00.100A_failsafe.up` + `…_70.00.100A_reinstall.up` | The two-file flash below |
| **Flash first, then the mp3 method (or serial)** | The same two files | The two-file flash below |
| **Serial console during the flash** | One `…_update.up` (70.00.335 or 352) + the `XX` folder | A single-file flash with a serial console attached, and one command pasted at the end |
| **The mp3 method only** | Depends on the exact build | A downgrade on 70.00.367, possibly nothing at all on 74.x |

The differences are written out in full [at the end of this page](#what-your-route-changes). Read your
route's block before you start, not after.

Three things are true of every route:

- The files must match your car's market: `NA`, `EU` or `ADR` in the filename. An ADR car shows `4A` on its
  screen. The [regions page](/firmware/regions) explains the codes, and what to do with a Japanese car. Flashing another market's firmware is treated
  everywhere as a brick risk.
- From 70.00.335 onwards, Mazda merged the two files into one: *"'Fail Safe Package' has been eliminated
  since 70.00.335. No need to perform Failsafe installation process since then."*<SourceCite ids="F-49" />
  If you see only one package, that is why.
- If your car **already reads 70.00.100** for your market, the target build is already installed and
  this step has nothing to add. Go on to [step 3](/procedure/rebrand).

## Why the order matters, and where the unit dies

A two-file release has a **failsafe** package (about 7 MB) and a **reinstall** package (0.9–2.3 GB). The
failsafe goes first and replaces the unit's boot and recovery images. The reinstall follows and replaces
the operating system<SourceCite ids="B-01,F-62" />.

<FlashSequence />

The dangerous moment is the gap between them. Once the failsafe is in, the unit is set to boot something
that does not match the system still installed. One reverse-engineer put it this way: *"it cannot boot
anymore"* if the power goes before the reinstall has run<SourceCite ids="F-19" />. The symptom is always
the same: a **black screen, the last radio station still playing, and the knob and touchscreen
dead**<SourceCite ids="F-19,F-22,F-37" />. The reset button combinations do nothing. It is recoverable,
but only on the bench, with the unit out of the car. [Risks and one-way doors](/guide/risks#the-brick-and-exactly-how-it-happens)
has the costs.

**Treat the order as a one-way choice.** Choosing the reinstall before the failsafe gives an "Install not
successful: System failure" loop at about 2 %<SourceCite ids="F-23,F-47,F-19" />. One owner is reported to
have got out by repeating Mazda's recovery, but this project has read that report only as a search
snippet<SourceCite ids="F-57" /> ⚠️. Others found no way out. One "tried more then 100
times"<SourceCite ids="F-19" />. One 124 that ended in a reboot loop had been updated "without running
fail-safe"<SourceCite ids="F-03" />. Another 124 stayed in the 2 % loop with a correct checksum, every size of stick and a
serial console, until its owner bought another unit<SourceCite ids="F-63" />.

## The pedal rule

::: danger Keep the car in accessory mode for the whole flash
In accessory mode (ACC) the car **switches itself off after 25 minutes**. The reinstall takes up to 40, so
unless something resets that timer, the car cuts the power partway through the flash<SourceCite ids="F-49" />.

- **Press and release the clutch** (manual) **or the brake** (automatic) **before the first Install, again
  as soon as the failsafe finishes**, and then **about every 20 minutes** until the flash is complete. Press the pedal only. Do
  not touch START.
- **Never switch the ignition off** until the flash is complete. Mazda: *"DO NOT turn IG OFF to avoid
  damaging CMU."*<SourceCite ids="F-49" />
- **Stay in the car, with the key.** Mazda asks you to stay inside at least until the failsafe has
  finished<SourceCite ids="F-49" />, and the pedal rule keeps you there for the rest. One unit that went
  black after a technician's update had been flashed with the windows open and the key away from the
  car<SourceCite ids="F-35" /> ⚠️.
:::

Mazda's own document asks for a pedal press after approximately 25 minutes and recommends *"a timer to 25
minutes"*<SourceCite ids="F-49" />. That is the same length as the timeout, so it leaves no margin. The
124 guides say every 20 minutes<SourceCite ids="A-01,B-01" />, and one vendor's copy of Mazda's procedure
says 15<SourceCite ids="F-47" />. Pressing more often costs nothing, and this site uses 20.

The timer below counts those 20 minutes, and stays at the bottom of the screen when you scroll or open another
page. Use it as a second alarm, never as the only one.

<FlashTimer />

❓ One reverse-engineer's page suggested that the engine has to be running to keep the unit
powered<SourceCite ids="F-38a,F-38b" />. That contradicts Mazda, whose procedure is done in ACC with the
engine off and the pedal resetting the timer. This site follows Mazda. Do not start the engine at any
point in this step.

## The two-file flash

The numbers in brackets are the matching steps of Mazda's full procedure<SourceCite ids="F-49" />. 124
owners report the same button combination on their commander<SourceCite ids="A-01" />.

### Wake the unit and clear the fault codes

1. With the ignition **off**, check that the navigation SD card and every USB, AUX and phone connection
   are out *(1)*.
2. Press START **once, without touching either pedal**. That puts the car in ACC without starting the
   engine. Wait for the unit to boot *(2)*.
3. Select **AM or FM radio** *(3)*.
4. Hold **Music + Favorites + Mute** together for 2–5 seconds. The Diagnostic Test screen opens *(4)*.
5. Enter **3**, then ENTER and CLEAR. Enter **2**, then ENTER, CLEAR and EXIT *(5–6)*. If you did this in
   step 1, it does no harm to do it again.

### Let the unit sleep

6. Switch the ignition **off**. From ACC that takes **two presses of START, with no foot on any
   pedal**<SourceCite ids="A-01,B-01" />; wherever this page says "ignition off", do the same. Close every door (the bonnet stays open
   for the charger: Mazda's bulletin locks every door "except hood"<SourceCite ids="F-50" />), **lock the car** with the remote, take all the keys
   **at least 5 m away**, and **wait 3 minutes** *(7)*. This puts the unit into its sleep mode, so the
   flash starts from a clean boot.
7. Unlock the car and press START **once, without the pedals**, to get back to ACC *(8)*.

### Start the update

8. Plug the stick into **one** USB port. Leave the other port and the SD slot empty *(9)*.
9. A message briefly confirms that the stick has been recognised *(10)*. One 124 owner never saw it and
   the update still found the stick<SourceCite ids="A-01" />. If the next steps show no packages, go back
   and replug it.
10. Open the Diagnostic Test screen again (**Music + Favorites + Mute**), enter **99**, then ENTER
    *(11–12)*.
11. Select **Search** *(13)*. **Do not go on unless both packages are listed**: *Fail Safe Package* and
    *Reinstallation Package*, each with version 70.00.100. Mazda's one-page version of this procedure asks
    for the same check: *"verify that both packages have actual version."*<SourceCite ids="D-04" />

::: tip The last moment when stopping is free
Nothing has been changed yet. If a package is missing **on this first search**, switch off and sort out the
stick. Later, at step 16, the same thing means the opposite: do not switch off, and go to
[stay powered](#before-the-bar). A package that is listed can still fail its certificate check.
:::

### File one: the failsafe

12. **Press and release the clutch or brake, and start your 20-minute timer.** The 25 minutes have been
    running since step 7. Then select **Fail Safe Package**, then **Install** *(14–15)*. Mazda: *"CAUTION:
    Always do the 'Fail Safe Package' first."*<SourceCite ids="D-04" /> In the longer version of Mazda's
    document this step carries the note "Only when updating to software version
    31.00.100A"<SourceCite ids="F-49" />, which reads like a leftover from an older release. For 70.00.100 the
    failsafe **is** needed.
13. It takes several minutes. One 124 owner timed it at about 8<SourceCite ids="A-01" />.
14. When it finishes, select **OK** *(17)*.
15. **Press and release the clutch or brake again**, and restart the timer *(18)*. Carry straight
    on. Mazda's note: *"proceed with following steps without stopping."*

### File two: the reinstall

16. Open the Diagnostic Test screen again, enter **99**, ENTER, then **Search** *(19–21)*. If nothing is
    listed now, **do not switch off**: go to [stay powered](#before-the-bar).
17. Press and release the pedal once more. Select **Reinstallation Package**, then **Install** *(22–23)*.
18. The screen shows "Preparing to update", goes black, then white, and a progress bar climbs from 0 to
    100 % *(24)*. Mazda says about 40 minutes. The same 124 owner took about 27<SourceCite ids="A-01" />.
    The bar can pause for several minutes, which is normal. Keep pressing the pedal every 20 minutes.

### Finish

19. When the update completes, the unit may show **"Please restart"**. **Do not restart the engine.**
    Switch the ignition **off**, without pressing either pedal *(25)*.
20. Remove the stick. Close the doors, lock the car, take the keys 5 m away and **wait 3 minutes**
    again *(26)*.
21. Unlock, press START **once without the pedals**, and wait **one minute** without touching any switch
    *(27)*.
22. Check the version: **Settings → System → About → Version information** *(28)*. See
    [what a finished flash looks like](#what-a-finished-flash-looks-like) below.
23. Switch the ignition off *(29)*. **Leave the navigation SD card out for now.** Mazda's step 30 puts it
    back, but on a 124 the maps will not work until step 3 has restored navigation, and step 3 is run
    with the card out as well<SourceCite ids="A-01" />.

<StepChecklist id="procedure-flash" :items="[
  'Original USB hub fitted; SD card, phones and other devices out',
  'Second stick with the same checked files within reach',
  'ACC with one press of START, no pedal; AM or FM radio selected',
  'Fault codes cleared (3 ENTER CLEAR, 2 ENTER CLEAR EXIT)',
  'Car locked, keys 5 m away, 3 minutes of sleep',
  'Back to ACC, stick in one port only, 99 then Search',
  'BOTH packages listed as 70.00.100 (if not, switch off now: nothing has changed yet)',
  'Pedal pressed before the first Install; timer started',
  'Fail Safe Package installed first, OK selected',
  'Pedal pressed again straight after the failsafe; timer restarted',
  'Reinstallation Package installed, pedal pressed every 20 minutes',
  'Ignition off at the end (no restart), stick out, 3 minutes of sleep',
  'ACC, one minute untouched, version checked'
]" />

## What a finished flash looks like {#what-a-finished-flash-looks-like}

The version string should read **`70.00.100 <REGION> N`**: `70.00.100 NA N`, `70.00.100 EU N` or
`70.00.100 4A N` for ADR<SourceCite ids="A-01,C2-16" />. The letter after the region is the navigation
engine, not a revision. The [regions page](/firmware/regions#the-on-screen-string) decodes the whole
string, and the Japanese case.

Several things now look wrong, and all of them are **expected at this point**. The car is running Mazda's
firmware without Fiat's branding:

- The boot animation is **Mazda's**, not Fiat's or Abarth's.
- The Bluetooth name is **"Mazda"**.
- **Navigation shows only a compass**, not maps. Mazda's firmware checks the car's VIN before it loads
  the map data, and a 124's VIN does not pass<SourceCite ids="B-01" />.
  [What you gain and lose](/guide/what-changes#why-navigation-breaks-—-and-why-it-is-not-a-fault) explains it.
- Your settings, presets and pairings are gone. That is true of every flash<SourceCite ids="F-50" />.

[Step 3](/procedure/rebrand) puts the branding, the Bluetooth name and the navigation back.
[What you gain and lose](/guide/what-changes) lists what cannot be put back.

## If the flash fails

**Look at the screen first. Has the update's progress bar appeared?** What saves the unit in one case can
kill it in the other.

### The bar has not appeared: stay powered {#before-the-bar}

::: danger Do not switch off, do not press START, do not pull a fuse
You are here if the failsafe is in and the reinstall will not start: a certificate error, "update package
is missing", no package listed, or "Connecting to firmware" and nothing more. You are also here if the
**failsafe itself** reported an error, or if a **single-file update** was started and shows no bar.

Switching off is the step that turns this into a [black screen](/recovery/brick).

1. **Press and release the clutch or brake now.** Restart your 20-minute timer and keep to it. Leave the
   charger connected.
2. If the screen says "Preparing to update", or is simply black or white, **wait**. Mazda's document lists
   those three screens before the bar, and says they take several minutes<SourceCite ids="F-49" />. Never
   pull the stick while one of them, or the bar, is showing.
3. If instead there is an error, or nothing was found, swap in the **second stick** you prepared in
   [step 1](/procedure/prepare#a-second-stick).
4. Open the Diagnostic Test screen (**Music + Favorites + Mute**), enter **99**, ENTER, then **Search**.
   Select the package that failed and **Install**.
5. If that fails too, **stay powered**. One person keeps pressing the pedal while another downloads the file
   again and prepares another stick.

**If you have already switched off and the screen still comes up**, you are still in this state. It can go
black at the next start. Do not switch off again: go through the list above now.
:::

⚠️ **How sure this is.** It is reasoning, not a tested fix. At least ten owners switched off or lost power
in this state, and every one of them ended with a black screen<SourceCite ids="F-19,F-22,F-23,F-37,F-40" />.
For some, the unit started normally once more before that. One owner of another Mazda did get the reinstall
in, after downloading the file again. The post does not say whether the unit stayed powered in
between<SourceCite ids="F-33" />. No 124 owner has reported a way out. For "Connecting to firmware" in
particular, no source shows how to get back to the Search screen.

If nothing on the list is possible any more, Mazda's recovery below is what is left. Treat it as the last
resort here: its first step is the switch-off that came before every one of those black screens. One owner
pulled the ROOM fuse after the screen had already gone black, and it did nothing<SourceCite ids="F-37" />.

### The bar appeared, then the screen froze or went white {#after-the-bar}

This is the case Mazda's recovery is written for: *"After the task bar is shown, if the screen turns to
white or freezes without showing a completion screen"*<SourceCite ids="F-50" />. The bar can also pause for
several minutes, which is normal. Mazda's text, word for word<SourceCite ids="F-49,F-50" />:

> a. Turn the ignition switch OFF. (Do not start the engine.)\
> b. Wait until the screen turns to black.\
> c. Remove the USB memory stick.\
> d. Remove ROOM fuse and wait for one minute.\
> e. Install ROOM fuse.\
> f. Turn ignition switch to ACC. (Do not turn to ON or Start.)\
> g. Confirm the screen below appears. *[the update screen]*\
> h. Connect the USB memory stick to the USB port.\
> i. Confirm that update process restarts.\
> j. Continue from step 25 (update successful) again.

**Find the ROOM fuse before you start, not when you need it.** On a 124 it is **F26, marked ROOM, 25 A, in
the fuse box in the engine compartment**<SourceCite ids="B-25" />. Mazda's bulletin puts it in the same
place<SourceCite ids="F-50" />. Check it against the chart on the lid of the fuse box.

### What the reports say about each message

| What you see | What it has meant | What has fixed it |
| --- | --- | --- |
| "Install not successful: System failure", looping at about 2 % | The reinstall was chosen before the failsafe; or a corrupt file or a bad stick<SourceCite ids="F-23,F-47,F-30" /> | An old or USB 2.0 stick fixed it for three owners<SourceCite ids="F-31" />. If the order was wrong, there is one second-hand report of Mazda's recovery helping ⚠️<SourceCite ids="F-57" />; if the diagnostic screen no longer opens, this is bench work. See [troubleshooting](/recovery/#system-failure-loop) |
| "Failed to validate package certificate" | The file or the stick: an altered download (an antivirus has done it), the wrong file, a failing stick, or the new hub fitted too early | **If the failsafe is already in, do not switch off:** [stay powered](#before-the-bar). If nothing is installed yet: download again, check the hash of the copy on the stick, refit the original hub<SourceCite ids="F-47,F-26,F-24,A-12" /> |
| Stuck at 19–21 %, radio frozen | An unreliable stick | Another stick; a branded one worked<SourceCite ids="F-36" /> |
| The stick is not seen, or no packages are listed | Wrong format, a Mac-formatted or oversized stick, or files older than your firmware allows | [Step 1](/procedure/prepare#the-usb-stick); [points of no return](/firmware/points-of-no-return)<SourceCite ids="F-24,F-31" /> |
| Reinstall sits at "Connecting to firmware" for over 20 minutes | Unknown | **Do not switch off:** [stay powered](#before-the-bar). One owner switched off, saw the unit start normally, and found a black screen the next day<SourceCite ids="F-22" /> |
| Black screen, radio still playing, controls dead | Power lost after the failsafe | Not fixable from the driver's seat. See [recovering a bricked unit](/recovery/brick)<SourceCite ids="F-19,F-37" /> |

Anything else belongs on [troubleshooting](/recovery/).

## What your route changes {#what-your-route-changes}

Every block stays readable whatever your route. If you used the [route wizard](/guide/route), yours is
marked.

<RouteBranch :routes="['id7-from-usb']">

The two-file flash above, unchanged. ID7, installed in step 1, **survives the flash to
70.00.100**<SourceCite ids="C2-13,C2-11" />. That is the point of installing it first, so do not
uninstall it and do not reinstall it now. Whether it really took shows up only in step 3, when the
branding tool runs or does not.

</RouteBranch>

<RouteBranch :routes="['serial-or-mp3']">

The two-file flash above, unchanged. If you are starting from **Fiat 59.00.562 or 563**, a flash from
those builds straight to 70.00.100A has [few reports, and none complete](/guide/eligibility#from-59-00-563) ⚠️.

If you plan to use a serial console in step 3 instead of the mp3 method, you do not need it during this
flash.

</RouteBranch>

<RouteBranch :routes="['id7v2-serial']">

You are on 70.00.335 or 352, which have already deleted ID7 and the serial passwords. The only window in
which ID7 v2 can be put back is **the end of a flash, before the first reboot**<SourceCite ids="C2-11,C2-14" />.
So on this route you re-flash **70.00.335 or 352** for your market (both exist for NA, EU and ADR), a
single `update.up`, with a serial console attached. Flashing 70.00.100 instead does not bring tweaking back. The credentials are already
gone<SourceCite ids="A-03" />. (That is true of ID7, USB sticks and serial. The mp3 method needs none of them:
[step 3](/procedure/rebrand#id7-v2) lists it among the lighter things to try first.)

How to wire and open the serial console is covered with the rest of the serial method in
[step 3](/procedure/rebrand#serial-console). Read that before you start. ⚠️ Two sources label the unit's serial
pins the other way round from each other<SourceCite ids="F-51,F-62" />, so if the console shows nothing,
swap TX and RX.

::: warning Test the console in both directions before you touch the update
Press Enter in the console. The unit must answer with a **login prompt**. Text scrolling by only proves that
the unit can talk to you. The prompt proves that it hears you, and the paste in step 3 depends on
that<SourceCite ids="C2-18" />. ❓ The sources disagree on whether the login itself still works on 335 and
352<SourceCite ids="C2-10,C2-14" />. It does not matter here: the paste does not need it.
:::

1. Put the `update.up` file **and the `XX` folder** from `ID7_Recovery_XX.zip` on the stick, side by
   side at its root<SourceCite ids="C2-09" />. On this route that is the one exception to "only the
   firmware on the stick".
2. Start the console, then follow Mazda's procedure above. There is **no failsafe**: after **99** and
   **Search**, select **Update Package**, then **Update**<SourceCite ids="F-49" />. The pedal rule
   applies exactly as above.
3. When the update is complete, the console text stops. Press Enter. **Before switching the ignition off or
   restarting anything**, paste this into the console<SourceCite ids="C2-09,C2-11" />:

   ```sh
   cp -r /mnt/sd*/XX/* /mnt/data_persist/dev/bin/; chmod +x /mnt/data_persist/dev/bin/autorun; /mnt/data_persist/dev/bin/autorun
   ```

4. Error messages at this point are expected<SourceCite ids="C2-09" />. After a minute, turn ACC off and
   on again, then continue with Mazda's steps from *(26)*.
5. **Test it before you close the dash.** Plug in a stick with the rebranding tool, as in
   [step 3](/procedure/rebrand#id7-v2). If no dialog appears, ID7 did not start. Keep the console open, try to
   log in as `cmu` with the password `jci`, and run<SourceCite ids="C2-09" />:

   ```sh
   sh /mnt/data_persist/dev/bin/autorun
   ```

This has to be repeated after **every** later flash, because each one deletes ID7 v2
again<SourceCite ids="C2-11" />. Before installing it, read [what ID7 leaves on your car](/security/).

</RouteBranch>

<RouteBranch :routes="['mp3-only']">

What you flash, if anything, depends on the exact build<SourceCite ids="C2-17,F-19" />:

- **70.00.367:** you can downgrade by USB to **70.00.352 or 335**, a single `update.up` for your market.
  That puts you on the serial-console route, and the flash itself is the one in the
  [serial route's block](#what-your-route-changes) above, with the console attached. If you would rather
  use the mp3 method, it has one report of working on 70.00.367 itself<SourceCite ids="B-01" /> ⚠️. In
  that case there is nothing to flash.
- **74.00.230:** a downgrade to v70 by USB has been done, but only on a unit out of the
  car<SourceCite ids="F-13,F-19" /> ⚠️. This site does not give a procedure for it.
- **74.00.310 and later:** there is **no USB road back to v70**. The unit hides every lower version from
  the package list<SourceCite ids="C2-17,F-24,F-19" />. There is nothing to flash. Go on to
  [step 3](/procedure/rebrand), where the mp3 method and the script edits for 74.00.324 are covered.

[Points of no return](/firmware/points-of-no-return) explains each of these limits.

</RouteBranch>

## Before you move on

The version string reads 70.00.100 for your market, or the build your route called for. The unit boots
with Mazda's animation and shows a compass where the map was. If you are on the serial route, the ID7 v2
command went in before the first reboot.

**[3 · Restore Fiat branding and navigation →](/procedure/rebrand)**

---

**Related:** [choose your route](/procedure/) · [1 · Prepare](/procedure/prepare) ·
[risks and one-way doors](/guide/risks) · [regions and file naming](/firmware/regions) ·
[recovering a bricked unit](/recovery/brick)
