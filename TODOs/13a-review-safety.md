# 13a — Review: instructions that can cost an owner their unit

Text, data and diagram fixes on the pages an owner reads before, during and after a flash. All of it belongs to
milestone R1 in [13-review.md](13-review.md). Do these in order: the first four concern the minutes in which a unit
is lost.

---

- [x] **#1** Separate the two states of a failed flash (R1 · M) — **critical, live today**
  - **What is wrong.** `docs/procedure/flash.md:252`, for a reinstall stuck at "Connecting to firmware": "**Do not
    switch off.** […] Use Mazda's recovery above instead". Step a of that recovery (`:227`) is "Turn the ignition
    switch OFF", and step d pulls the unit's fuse. Row `:249` (certificate error) lists fixes that all mean leaving
    the car, with no warning to keep the power on. `failures.ts:129-130` repeats the contradiction.
    `docs/recovery/index.md:86-91` calls the same recovery "the best available option".
  - **What the sources say.** At least ten owners switched off or lost power with the failsafe installed and the
    reinstall not started: seven in `[F-19]`, and one each in `[F-22]`, `[F-23]`, `[F-37]`, `[F-40]`. Every one ended with
    a black screen. For some the unit started once more first. An Abarth 124 in `[A-12]` post 10 very likely belongs here too.
    One owner of another Mazda did get the reinstall in after downloading the file again (`[F-33]`, 2016, 59.x firmware ⚠️);
    the post does not say whether the unit stayed powered. Mazda's bulletin `[F-50]` limits the fuse recovery to a flash
    already under way: "After the task bar is shown, if the screen turns to white or freezes".
  - [x] In `flash.md`, split "If the flash fails" into two parts, placed before the quoted recovery:
    - **A. The reinstall progress bar has appeared.** Mazda's recovery applies. State `[F-50]`'s condition.
    - **B. The bar has not appeared**: the failsafe is in and the reinstall will not start (certificate error, package
      missing, "Connecting to firmware", nothing listed); **or** the failsafe itself reported an error; **or** a
      single-file update was started and shows no bar. A `danger` box: do not switch off, do not press START, do not
      pull the fuse. Press the pedal now and keep to the interval. Leave the charger on. Swap in the second verified
      stick, then 99 → Search → Install again.
  - [x] Four more lines in B:
    - Before the bar, "Preparing to update", a black screen and a white screen lasting several minutes are **normal**
      (Mazda's step 24, `[F-49]`). Never pull the stick while one of them, or a bar, is showing.
    - If the retry fails too, stay powered. One person keeps pressing the pedal while another downloads the file again and
      prepares another stick.
    - If you have already switched off and the screen still comes up, you are still in this state. Do not switch off
      again: retry now.
    - No source shows how to get from "Connecting to firmware" back to the Search screen.
  - [x] Label B as reasoning from these reports, not as a tested fix, and cite the `[F-33]` case. Mazda's recovery stays as the
    last resort, with the reason: its first step is the switch-off that came before every one of these black screens. One owner
    tried it after the screen had gone black, and it did nothing `[F-37]`.
  - [x] Point table rows 249 and 252 to B. Rewrite `recovery/index.md:81-91` to match, and remove "it is what the
    sources advise": `[F-22]` never mentions a fuse.
  - [x] Rewrite the fixes of `connecting-to-firmware-hang`, `certificate-validation-failed` and `failsafe-install-failed` in
    the same order. Add `A-12`, `F-33` and `F-37` to their sources.
  - [x] `recovery/index.md:72`: "Something has changed the file" becomes "Usually the file or the stick". The 124 owner
    in `[A-12]` reports that the hashes matched, so ask for a hash of the copy **on the stick**.
  - [x] Add the second stick to `prepare.md` and to both checklists now, because B depends on it: a different model, the same
    two files, hashed after copying. `#3` completes the item.
  - [x] Correct `research/OPEN-QUESTIONS.md` row 21a and row 6 of the failure table in `research/raw/F-rollback-failures.md`.
  - [x] Point the *Next* line in `CLAUDE.md` at `TODOs/13-review.md`. Today it sends a new session to `10`.
  - [x] Ask the author to push as soon as this is done (Q1). Do not wait for `#15`.
  - **Done when:** a test in `data-invariants.test.ts` fails if one failure entry both says "do not switch" and offers
    the ROOM fuse without saying that it starts with the ignition off; the three rendered passages agree when read
    side by side.

- [x] **#2** Stop calling the wrong file order recoverable (R1 · S)
  - `flash.md:89-92` and `:248`, `recovery/index.md:63-67`, `failures.ts` entry `system-failure-loop`. The page says Mazda's
    recovery "has fixed" the loop and "That mistake is recoverable", citing `[F-23, F-47, F-57]`. `[F-23]` and `[F-47]` are the
    same owner, who says "I tried several ways but can't fix it". `[F-57]` was read only as a search snippet. In `[F-19]` one owner
    "tried more then 100 times" (page 3) and two more report the same mistake (page 7). A 124-forum owner who ran the reinstall
    without the failsafe, and then patched the chip, ended in a reboot loop `[F-03]`.
  - [x] New wording: this can leave the unit looping; one owner is reported to have got out by repeating Mazda's recovery
    (⚠️ search snippet only); several others report no way out. Treat the order as a one-way choice.
  - [x] Cite `[F-23]` and `[F-47]` for the symptom, and count them once. For "try another stick" cite `[F-31]`, where three owners
    were helped by an old or USB 2.0 stick. `[F-30]`'s owner never got it fixed.
  - [x] "Then install the failsafe first" becomes "**if** the diagnostic screen opens again". Add the last step: if it does not,
    this is bench work, with a link to `/recovery/brick`.
  - **Done when:** every citation on a "fixed by" claim points to a post that reports a fix.

- [x] **#3** Make the reader prove both files before installing the first (R1 · S)
  - `flash.md:156-161` and both checklists. Nothing says to stop if a package is missing. Mazda does, in the one-page version of
    its procedure (`[D-04]`, part B, step 12): "Select 'Search' and verify that both packages have actual version."
  - [x] Step 11: stop unless **both** *Fail Safe Package* and *Reinstallation Package* are listed with version 70.00.100. **On this
    first Search only**, before anything is installed, a missing package means: switch off and sort out the stick. At step 16
    the same symptom means the opposite: do not switch off, go to state B.
  - [x] Finish the second-stick item from `#1`, and note that a listed file can still fail its certificate check.
  - [x] Pedal: the 25 minutes start at step 7, but the first press comes at step 15. Begin steps 12 and 17 with "Press and
    release the pedal, then select Install", and start the timer at step 12.
  - **Done when:** the pedal comes before both Installs, and both checklists contain the two new items.

- [x] **#4** Redraw the danger zone in `FlashSequence` (R1 · S)
  - `theme/components/diagrams/FlashSequence.vue:40-56`, `:67`, `:113`. The red box sits between the two files, the reinstall is
    drawn in neutral grey, and the note reads "never switch the ignition off between the two files". The page says never until the
    flash is complete, and the timer says a missed press **during the reinstall** is how units die.
  - [x] Draw the zone from the end of the failsafe to the end of the reinstall, with the reinstall inside it.
  - [x] The note becomes "never switch the ignition off until the reinstall has finished", as prominent as the pedal line.
    Align `<desc>` and the caption.
  - [x] The caption (`:136-139`) also calls a black screen with the radio playing an "unmistakable" sign of the brick. `#5` shows
    that it is not: add "during a flash".
  - **Done when:** `diagrams.test.ts` rejects the old wording, and the picture has been looked at in both colour schemes.

- [x] **#5** Do not diagnose every black screen as the brick (R1 · M)
  - `recovery/index.md:14-25` names the brick without asking whether a flash was running. The mp3 method opens test screens that
    contain **DISPLAY TOGGLE**, which switches the display off. `[B-26]`: "DO NOT TOUCH THIS OPTION". One reader of the mp3 article
    did it and was left with a black screen `[B-04]`. The site never warns about it. That owner would be told to open the unit
    and rewrite its boot chip.
  - [x] `rebrand.md`, before **step 4** of the mp3 method (the screen opens at step 4 and is tapped in step 5) and in the `mp3-only`
    block: touch only **Open Terminal**, **Next** and **Terminal**; never **DISPLAY TOGGLE**. The published fix needs a USB tweak stick, which this route cannot run.
  - [x] `recovery/index.md`: the first question becomes "Were you in the middle of a firmware flash?". Yes leads to the brick. No leads
    to the brightness control, a Nav + Mute restart, the display toggle, then failing hardware.
  - [x] New entry `display-toggle-black-screen` in `failures.ts` (phase `after-tweaks`, severity `serious`, sources `B-26`, `B-04`).
    Update the expected count in `tools/verify-data.mjs`.
  - [x] `recovery/index.md:23-24`: "Anything else can be dealt with where you sit" is false for `boot-loop-after-tweaks`,
    `74-downgrade-wall`, `serial-adapter-burned` and `system-failure-loop`. Add a boolean `bench` to `Failure`, true where an owner
    needed a programmer or a replacement unit, and let `SymptomTree` mark those entries.
  - [x] Mention the blind factory reset `[B-15]` with its limit: it does not work on a bricked unit.
  - **Done when:** the new entry renders, and a test compares the entries marked `bench` with an explicit list of ids that includes the
    four above. Matching words in the fixes is not enough: two of the four mention neither a programmer nor a unit.

- [x] **#6** Report the brick that happened with the EU files (R1 · S)
  - `docs/firmware/obtaining.md:45-47, 94-103` recommends the EU community bundle and says the MD5 "settled" which file is good, because
    the rival file gave a certificate error. In the thread it cites, `[A-12]` posts 10 to 15 (June 2025), an Abarth owner used that bundle, got the
    same kind of error, and lost the unit. They then reported that the hashes matched, on a stick that was new.
  - The rival file is not shown to be bad either. Its owner says the same copy had installed on other cars, and the car that refused it had tweaks
    on it (`[A-01]` page 9, post 163).
  - [x] Add a ⚠️ single-report box with the `[A-12]` account. State that the certificate error has been seen with both EU files and that its cause
    is unknown.
  - [x] Replace "settled" with what is known: this MD5 was published in one comment on Ameridan's blog `[B-01]`, and the community bundle's file has it.
  - [x] One matching line in the certificate entry on `/recovery/` and in the flash table. Correct `research/OPEN-QUESTIONS.md:15-20`,
    `INVENTORY.md:90` and the notes at `files.ts:369`, and add post 15 to `research/raw/A-124spider-forum.md` §5.
  - **Done when:** the three pages give one account, and none of them says that a matching hash rules out this failure.

- [x] **#7** Describe the rebranding risks as the sources do (R1 · S)
  - `rebrand.md:276-284` says two owners lost their unit to AIO 1.51, then recommends "MZD-AIO 2.8.3 or later". In `[A-04]` one unit came back
    after AIO 1.51 was removed, then failed for good a week later, after the owner added and removed the Speedometer "using the latest
    MZD-aio". Which of the two caused it is not known: the owner also wrote "I can't say for certain I've corrected all the files I mismanaged".
  - [x] Describe the two cases separately, with that uncertainty ⚠️. After the recommendation, add: one tweak at a time, and test before the next.
    One line on `verify.md:93-94` too.
  - [x] Under the seven questions on `rebrand.md`, say that the tool permanently switches off the unit's watchdogs as soon as the reader answers
    YES to the first one (`tweaks.sh` in the held package, from line 703). The full explanation is in `13c #4`.
  - **Done when:** the box agrees with `[A-04]` posts 533970, 533989 and 534615 and with `[F-06]`.

- [x] **#8** Repair the hardware step (R1 · S)
  - [x] **Switching off from ACC takes two presses of START** `[A-01]`. `hardware.md:129` says one; `flash.md:143, 178, 185` do not say.
    Explain it once at `flash.md` step 6: two presses, no foot on any pedal.
  - [x] **The navigation SD card.** Step 3 puts it back in the old hub, and the page then stores the old hub without mentioning the card.
    Mazda's sheet `[E-08]` moves it to the new one. Add it to steps 14 and 18, to the checklist, and to the symptom table on `verify.md`.
  - [x] **Mazda's warning** `[E-08]`: level ground, parking brake, wheels blocked. The page has none of it and tells automatic owners to
    select N. Open the PDF for the exact words. Move "select N" before the battery is disconnected.
  - [x] **Plugs.** Step 17 omits the two commander plugs and the second console plug. List every plug removed, "until each one clicks".
  - **Done when:** each plug and the SD card removed in steps 5 to 13 appear again in steps 14 to 18.

- [x] **#9** State the limits of the flash-programmer method where it is offered (R1 · S)
  - `recovery/downgrade.md:54-57`, `firmware.ts:468-474`, `failures.ts:195-206`, `DowngradeWalls.vue:127`. Owners in `[F-19]` pages 7 and 8
    warn against it on units delivered with 74.x, and one puts the limit at 70.00.335 from the factory. No 124 left the factory so, but a
    **replacement unit** can have.
  - [x] Add one ⚠️ sentence in the four places, and say that this project holds no verified older image.
  - [x] `reboot-loop-after-nor-patch` says only "Not established". Add what its source `[F-03]` reports: "I updated to v70 without running
    fail-safe", and an offset typed as `0x01000`, one zero short of `0x010000`. Nobody confirmed either as the cause ⚠️.
  - **Done when:** the sentence is in all four places.

- [x] **#10** No link from a warning to an empty page (R1 · S)
  - `/recovery/brick` is a stub that says "Nothing on this page should be relied on", and the danger box on `/recovery/`, the risks page, the
    downgrade page and the flash page all send owners there. `security/link-safety.md:94-97` sends readers to `/reference/inventory`
    to check a file, which is also a stub.
  - [x] Replace the stub's body until the page is written. First line, before anything else: **"If your screen still works, do not switch off: go to
    state B on step 2."** Then: if the screen already stays black, leaving the car off loses nothing more, so do not hurry (reasoning, not a report);
    a link to the catalogue entry `#black-screen-after-failsafe`; the two ways out (programmer or used unit) with the costs from `/guide/risks`;
    sources `[F-19]` and `[F-03]`.
  - [x] Mark unfinished pages in the frontmatter instead of by a phrase: `status: stub` on the five `/reference/` pages, `status: interim` on
    `/recovery/brick`.
  - [x] `guide/risks.md:67`: "The full bench procedure is on…" becomes "is being written".
  - [x] Point the file check at `/firmware/obtaining#check-a-file-in-your-own-browser`.
  - **Done when:** a test fails if a `danger` block links to a page with `status: stub`.

- [x] **#11** Tell ADR and Japanese owners the truth about their files (R1 · S) — the Japan half needs Q4
  - **ADR.** `firmware/regions.md:26, 33, 65`, `prepare.md:50` and `flash.md:64` say that filenames carry `4A`. Every real file is
    `cmu150_ADR_…`. Write "`4A` on the car's screen, `ADR` in filenames" in all five places.
  - **Japan.** `regions.md:66` says the 124 was never sold there. The Abarth 124 went on sale in Japan on 8 October 2016. The
    procedure offers `JP` as a region of the 70.00.100A pair, which no source reports for Japan, and the navigation fix does not work there.
  - [x] ADR corrected in the five places.
  - [x] Japan corrected in `regions.md`, `research/INVENTORY.md:112` and `research/raw/D-firmware-availability.md:370`. Remove `JP` from the filename
    lists at `prepare.md:50` and `flash.md:64`. Also correct "all markets are covered" at `docs/index.md:76` and `README.md:44`.
  - [x] On `/procedure/`, `/guide/eligibility` and the home page, say that no source documents this upgrade for a Japanese car.
  - [x] Archive and register a source for the sale date: `https://car.watch.impress.co.jp/docs/news/1013994.html`.
  - **Done when:** a data test requires `_ADR_` in every ADR filename, and the three pages carry the sentence about Japan.

- [x] **#12** Correct the summaries owners take to the car, and the serial route (R1 · M)
  - `guide/route.md:57, 93, 110` offers copyable blocks "to take to the car". The one for 70.00.335/352 lists the 70.00.100A pair,
    which `flash.md:286-288` says does not restore access, and leaves out `ID7_Recovery_XX.zip`. The one for 367 and 74.x offers a downgrade that
    74.00.310 and later do not have. The first omits the ID7 package.
  - [x] Rewrite the three `Files` lines from `flash.md`, split by build as the procedure hub does.
  - [x] `prepare.md:39`: "everyone needs the first three" is wrong for two routes. Split the table by route. Add
    `cmu150_<REGION>_70.00.335C_update.up` and `…_352B_update.up`, with what `INVENTORY.md:95-96` knows per market (the 352B name is confirmed for
    NA and EU only). Where no hash is held, say so.
  - [x] **Test the console in both directions before the update.** Press Enter: the unit must answer with a login prompt. Scrolling text only proves
    that the unit can talk to you; the prompt proves that it hears you, and the paste depends on that `[C2-18]`. `flash.md:290-292` sends owners to log
    in instead. On 335/352 the login itself may be refused ❓ (the sources disagree); that does not matter for the paste.
  - [x] The paste goes in after pressing Enter at the end of the update. Then, **only if ID7 does not start after the paste**, add the rescue from
    `[C2-09]`: try to log in as `cmu` / `jci` and run `sh /mnt/data_persist/dev/bin/autorun`. Test a tweak stick before closing the dash.
  - [x] Until `13b #3` is done, `RouteWizard` lists files only for the first two routes and never for a car already on 70.00.100. Otherwise it links to
    `/procedure/flash#what-your-route-changes`. Today it offers the 70.00.100A pair to everyone, which for some means a needless flash.
  - **Done when:** reading only the serial blocks in order, every file, login and tool used is listed in step 1.

- [x] **#13** Say which Mazda document to print, and which fuse is ROOM (R1 · S)
  - [x] `[F-49]` step 14 brackets the failsafe step "Only when updating to software version 31.00.100A". `[D-04]`, cited beside it, has the
    same step without the bracket and with "Always do the 'Fail Safe Package' first". A careful reader of `[F-49]` could skip the failsafe.
    Send two-file readers to `[D-04]` and single-file readers to `[F-49]`, and explain the bracket at step 12.
  - [x] The site says no source names the ROOM fuse on a 124. One does: the fuse table in `[B-25]`, "124 SPIDER ~ FUSES", lists **F26, ROOM, 25 A, in the
    engine compartment**. Mazda's bulletin puts it in the same place `[F-50]`. Correct `flash.md:238-242` and `recovery/index.md:64-65`, tell owners to check it
    against the chart on the fuse-box lid, and close `OPEN-QUESTIONS.md` 18a.
  - **Done when:** both documents appear in `prepare.md` with their purpose, and both pages name the fuse.

- [x] **#14** Put the verdict first in the downgrade table, and the truth on the home page (R1 · S)
  - [x] `DowngradeMatrix`: on a phone the "How" column is off-screen, so "74.00.310 → anything below" reads as allowed. Begin every row
    with one of four verdicts: "USB"; "USB, tried on a bench unit only ⚠️" (74.00.230); "Not possible over USB (programmer only)"; "Never reported".
    `downgrade.md:50`, `procedure/index.md:124`, `flash.md:325` and `points-of-no-return.md:58` say "on the bench" for 74.00.230, which reads as if it needed a programmer. Make them agree.
  - [x] `docs/index.md:50-52, 59-68` and `README.md:20-21` say that procedure, hardware and recovery "are still stubs". Only `/recovery/brick`
    and the five `/reference/` pages are. Correct both, and name `/recovery/brick`.
  - [x] Put "Not tested on a car yet" in a short box of its own directly under the buttons. It is the most important sentence on the
    page and sits below outdated status.
  - **Done when:** a test compares every page that has a `status` (see `#10`) with those the home page names.

- [ ] **#15** Read, then publish (R1 · S)
  - [ ] Render the pages touched here to plain text and read them end to end, as `CLAUDE.md` asks.
  - [ ] Walk the procedure as four owners: NA on 56.00.530, EU on 59.00.563, ADR on 70.00.352, EU on 74.00.311.
  - [ ] The author pushes (Q1), and someone watches the run: it will be the first on GitHub's new `ubuntu-latest` image. Then add to `CLAUDE.md`: a finished page is published the same day.
  - **Done when:** the live flash page shows states A and B, and the live wizard lists no file for a car on 70.00.100.
