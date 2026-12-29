# 13c — Review: facts, citations and explanations

Corrections to the written pages that do not put a unit at immediate risk. Each one was checked against the source
it names. When a correction also applies to `research/`, change both in the same task. Milestones are in
[13-review.md](13-review.md).

---

- [ ] **#1** Cite the right sources on the verification page (R2 · M)
  - `docs/firmware/obtaining.md` cites `A-03` in seven places. That source is a thread about 70.00.367 and contains no firmware MD5. `research/INVENTORY.md` uses forms such as `[A-3]`, `[D-02]` and `[D-07]` to mean *section* 3 of `raw/A`,
    and `sourceById` pads `A-3` to `A-03`, so the mistake resolves and passes every test.

    | Line | Claim | Source |
    | ---: | --- | --- |
    | 30 | Mazda's CDN serves the NA files | `D-01` |
    | 47 | the community bundles | `A-12` |
    | 85 | NA MD5s | `F-19` page 13; `D-01` for the origin |
    | 96, 100 | EU MD5s | `B-01`, comment of 22 April 2024; `A-01` page 9 for the rival value |
    | 113 | ADR MD5s | `F-19` page 11 |
    | 142 | VirusTotal's size limit | none: say it is this project's own check |

  - [ ] Replace the seven citations. Open each source and find the value before citing it.
  - [ ] Rewrite the section references in `INVENTORY.md` in a form that cannot be a source id (`raw/A §3`). `[D-02]`, `[D-06]`, `[D-07]` and `[D-09]` mean sections there and are also real source
    ids, so no test can find them: read each sentence.
  - [ ] Change the two tests that require unpadded ids to resolve (`tests/components.test.ts:62`, `tests/sources.test.ts:26`) and the example in `docs/dev/components.md:135`.
  - **Done when:** `sourceById` rejects ids without zero-padding, and a test rejects any bracketed id in `research/*.md` that is not registered.

- [ ] **#2** Answer the keyboard question (R2 · S)
  - Four passages say it is not known whether the **original** hub drives a USB keyboard, so owners on two routes are told they may have to open the dash first (`procedure/index.md:54-57`, `prepare.md:208-210, 228-229`, `rebrand.md:116-122, 243`). The archive
    has an answer: in `[A-13]` a 124 owner on 70.00.100 completes the method and then moves on "to the hardware". `[C2-17]` has an owner on v74 without the new USB ports, and a test: "plug it in and check if you can use the arrow keys to navigate in the normal menu."
  - [ ] Say that owners have done this before fitting the new hub ⚠️, and that this is read from their wording. Add the arrow-key test to step 1 for both mp3 routes. Keep the fallback.
  - [ ] Evidence to cite: `[A-13]` posts 647286 and 647293, and the comment of 20 December 2025 on `[B-04]` (factory 59.00.563, hub not yet fitted). The arrow-key test was reported on v74, so a
    failed test on other firmware proves nothing.
  - [ ] Mark the question ⚠️ instead of ❓ in `OPEN-QUESTIONS.md:74-77, 176` and in the plan of `11`. Do not close it: nobody states the hub outright.
  - **Done when:** all four passages say the same thing with ⚠️ and the fallback, and the test comes before the flash.

- [ ] **#3** Report the 70.00.335 case correctly (R2 · S)
  - Six places say one owner "could not get it to run" on 70.00.335. In `[A-13]` the terminal **did** open; the unit did not mount the USB stick ("There is no USB drive showing in your mnt directory"), and the archived copy ends there, so the outcome is unknown. Owners on 335/352 are sent to open the dash without being offered the lighter attempt.
  - [ ] Correct `procedure/index.md:111-113, 148`, `rebrand.md:230-232`, `guide/route.md:86-87`, `points-of-no-return.md:87, 92-94`, `security/index.md:130, 139`, the note at `firmware.ts:287` and
    `OPEN-QUESTIONS.md` #6.
  - [ ] On the serial route, list the options by cost, each with its confidence: mp3 on the current build; downgrade to 70.00.100 and use mp3 there (nobody reports the combination); re-flash with a serial console.
  - [ ] `flash.md:287`, "does not bring tweaking back", applies to ID7, USB and serial access. Say so.
  - [ ] mp3 block: if `/mnt` shows no `sd…` entry, the stick is not mounted; try another FAT32 stick. On 335/352 the script also needs the line 161 edit (`rebrand.md:208-216`).
  - **Done when:** the six places say the same thing.

- [ ] **#4** Rewrite "How ID7 actually works" (R3 · L)
  - `docs/security/index.md:38-100`, `Id7Mechanism.vue`, `RouteComparison.vue`, `glossary.ts:59-63`, `files.ts:194`, `research/PROCEDURE-DRAFT.md` §4b, `INVENTORY.md:130`, `CLAUDE.md`. The conclusion holds: ID7 leaves root logins with published passwords. The explanation does not:
    - The signed package plus `CMD_LINE=` is **ordinary USB side-loading**, which 59.00.502 closed `[C2-10]`. It is not what keeps ID7 working. Once installed, ID7's own scripts watch for a stick and read the line themselves (`run-tweak-from-usb.sh`). As written, the page
      implies that a stick would still install ID7 on 59.x, against the site's own route table.
    - There is no "second SSH daemon": the line that would start one is commented out in both packages held here (the 2017 originals did start one, on port 24000 `[C2-10]`). ID7 rewrites the **unit's own** SSH settings. Those settings are identical in v1 and v2, so "v2 is broader" is wrong. The real difference in v2 is
      `44-recovery-recovery`, which puts ID7's start-up hook back. From 70.00.335 the update deletes the scripts and changes the passwords `[C2-14]`.
    - The firewall script runs once, 90 s (v1) or 60 s (v2) after start, and only if it had not been replaced.
  - [ ] Two parts: *How USB tweaks got in before 59.00.502*, then *What ID7 adds*, which is why it must be installed before 59.00.502 and why Mazda answered with a script that deletes it.
  - [ ] Delete the tip that says running the rebranding tool means running this mechanism. That tool refuses anything but v70.
  - [ ] New section **Removing it**: what the installer's own Uninstall removes, and what it leaves (password file, SSH settings, firewall script, udev rule).
  - [ ] New section **What the rebranding tool leaves, on every route**: `MazdaToFiatV70AIO/tweaks.sh:703-756` switches off the system watchdogs ("Permanently Disabled!") and enables local scripts in the interface browser, as soon as the reader answers YES to the first question.
    `13a #7` adds the one-line warning on `rebrand.md`; this is the explanation it links to. "Leaves nothing" is true of the
    mp3 payload, not of the route.
  - [ ] Wi-Fi: cite `[B-03]`, not `[B-05]` and `[C2-10]`. MZD-AIO switches it back on in North America. ADR: no source found ❓. The unit joins a network; it does not broadcast one unless ID7's optional `00-start-wifiAP` part `[C2-10]` or the test
    screen is used.
  - [ ] The `adb` file is Google's Android Debug Bridge for ARM, and no active script starts it. Close `OPEN-QUESTIONS.md` 10b.
  - [ ] Cut the opening to one paragraph, and move "How this surfaced" on `link-safety.md` to the changelog planned in `11`.
  - **Done when:** each statement about what runs names the script it was read from; a search for "second SSH" and "command injection" finds only the pre-59.00.502 description.

- [x] **#5** Make file statuses mean what they say (R3 · M) — needs Q5
  - `types.ts:42-44` defines "verified" as matching hashes or the author's own copy, **and** a clean scan. Fourteen files from their author and four from Mazda's own CDN meet it: 17 say "collected" and one
    "verified-pending-AV". The EU and ADR failsafes are scanned clean too, and still say "pending". The page prints these codes with no legend. The scan results are in `research/VT-RESULTS-hashes.tsv`.
  - [x] Replace the typed status with its inputs (`provenance`, number of independent hash reports, `scan`) and derive it in one function.
  - [x] Print plain words, with a two-line legend above the table. Correct `INVENTORY.md:22`, which says that no scan has been run.
  - **Done when:** a test ties every status to its inputs.

- [ ] **#6** Update what is known about flashing over Fiat 59.00.562 and 563 (R3 · S)
  - `guide/eligibility.md:67-74`, `guide/route.md`, `procedure/index.md` and `flash.md:273-275` say that nobody has reported it "either working or failing". The archive holds three partial reports, none of which names both ends of the step:
    - `[A-13]`: "I can confirm v59 to v70 and then tweaks via USB mp3 bypass works", without naming the build.
    - `[B-01]`, comment of 14 September 2020: 59.00.562 to **Mazda 59.00.502** "without trouble", on a 2019 Abarth.
    - `[F-59]`, read as a search snippet only ⚠️: a Fiat dealer flashed Mazda 74.x over 59.00.562 NA.
  - A 2019 owner's own account of the step from 59.00.563 is at `https://www.billswebspace.com/124Abarth.html`, linked from `[A-01]`. It is **not yet in the archive**, and does not name the v70 build.
  - [ ] Capture and register that account before using it.
  - [ ] Change ❓ to ⚠️ on the four pages with one shared wording, and update `OPEN-QUESTIONS.md` #4.
  - **Done when:** the four pages cite the same registered sources.

- [ ] **#7** Correct four explanations (R3 · S)
  - [ ] **Signing.** Eight places say that updates are signed "from here" (70.00.367). `FIRMWARE-MATRIX.md:33` says every package has always been signed `[F-62]`; what changed is that the login credentials are gone. Files: `firmware/index.md:80`, `points-of-no-return.md:51`, `guide/risks.md:24`, `guide/route.md:101`,
    `procedure/index.md:129`, `RouteWizard.vue:39`, `firmware.ts:338`, `route.ts:42`. `CLAUDE.md` gives the same reason: correct it too.
  - [ ] **Regions.** `regions.md:91-97` says a mismatch is "treated as brick risk everywhere". `[B-01]`, cited in that box, tells owners of moved cars to choose the version for the new region, and `[F-25]` is a second report with no brick. Keep "match your region"; show the disagreement ❓; add a line for imported cars.
  - [ ] **The brick.** `guide/risks.md:39-65` describes it differently from the flash page and cites `[F-49]` for bench costs, which it does not contain. Reuse the flash page's wording and cite `[F-19]`, `[F-03]`, `[F-38a]`.
  - [ ] **Wireless CarPlay.** "Not achievable on this unit" (`guide/index.md:34`, `what-changes.md:79-83`) contradicts the clone page. Mazda's own is not available; add-on boxes exist, with mixed reports. `verify.md:70` states the firmware it needs flatly; it is disputed ❓.
  - **Done when:** each explanation reads the same on every page that gives it.

- [x] **#8** Show the evidence the matrix already holds (R3 · M)
  - `FirmwareMatrix` never renders `otherRoutes`, `Support.note` or `sourceIds`. The row where ID7 is installed shows "ID7 survives: unknown"; its note says "This is where ID7 v1 gets installed". The page promises "the whole matrix, every column".
  - [x] First correct the data: `single-report` is used where nobody has reported anything (59.00.502, 59.00.524, 70.00.352), and 74.00.230 is `confirmed` on the strength of a report for 74.00.311. Allow `available: "unknown"` in `FirmwareRoute`, and make `Support` a union that cannot say "confirmed unknown".
  - [x] 70.00.335 stays `contradictory`. Seven rows have an empty `sourceIds`: fill them.
  - [x] Add an "Other ways in" column with method, confidence and note. Render notes and sources.
  - **Done when:** a test finds every method and note in the server output, as the `PartFinder` test does.

- [ ] **#9** Complete the downgrade page (R3 · S)
  - [ ] `[A-03]` is cited as an owner who downgraded and still could not run tweaks. Seventeen days later the same owner wrote: "Finally I solved the problem, I have firmware 70.00.100 and all the Fiat rebrabding, plus USB access for tweaks." It is the only full recovery of a 124 from a dealer-flashed 367
    found so far. Add it, say that the method is inferred from the plan agreed on 2 April, and correct `raw/F`.
  - [ ] File order. Reinstall-first: `[F-29]` started at the midpoint, on a bench unit; `[F-20]` did it without describing the midpoint. Failsafe-first: another owner in `[F-20]` (post 2417297) succeeded. The page calls the midpoint untested. Add the reports, and say that failsafe-first has the same
    dangerous interval going down as going up. Keep giving no recommendation.
  - [ ] `downgrade.md:111-114` reads `[A-05]` as a finished downgrade; that owner was apparently going back **up** to v70. They say they got there only after refitting the original hub, although they had flashed with the new one before, and later blamed the stick ⚠️. Correct the page and the first row of
    `DOWNGRADE_PATHS`.
  - **Done when:** each file order has at least one owner's report beside it.

- [ ] **#10** Small corrections on the hardware pages (R3 · S)
  - [ ] `hardware/index.md:64`: the owner who found navigation working after v70 has an MX-5. Say so, and drop the navigation clause.
  - [ ] `part-numbers.md`: `[E-36]` reports `TK78-66-9U0E` working on a CX-8. Interchangeable cable sets are reported for NA, EU and ADR; nobody has compared the Japanese one ❓.
  - [ ] `HubWiring` shows "SD nav" on the head unit; the slot is on the hub. ⚠️ Confirm with a photo of the connectors.

- [ ] **#11** Small corrections on the procedure pages (R3 · S)
  - [ ] Pairings: three passages disagree (`prepare.md:103`, `flash.md:217`, `rebrand.md:44`). Keep the instruction and `[B-01]`'s own words.
  - [ ] The mp3 payload has its four files inside an `mp3` folder (`rebrand.md:124-126`). Say to keep the folders as they are. The stick may appear as `sdc1`; the one-line form is `sh /mnt/sdb1/tweaks.sh` `[A-13]`.
  - [ ] `rebrand.md:223-227` quotes a warning the script cannot reach: an earlier check stops first.
  - [ ] The three script edits also cover 74.00.230, 310 and 311; 74.00.331 needs a higher value. Ask for an editor that keeps Unix line endings.
  - [ ] The serial adapter must have **3.3 V** signals (an owner's post in the archived page 1 of thread 200450, "5V variants - not good" ⚠️; not in `[F-51]`). MZD-AIO often starts only with the computer offline.
  - [ ] `[F-60]` was read as a snippet only: add ⚠️. During the debug copy `[B-01]` asks for the pedal every 10 minutes.
  - [ ] `prepare.md:111-113`: keep the ❓ failed-flash reason for removing tweaks, and add `[F-19]` posts 2526168 and 2580701, which blame leftover tweaks for a failed failsafe that ended in a black screen. Add the second reason from `[B-01]`: memory for the navigation restore.
  - [ ] `flash.md:143`: with a charger connected the bonnet stays open. Cite `[F-50]` step 11, which locks every door "except hood".

- [ ] **#12** Small corrections on the firmware and guide pages (R3 · S)
  - [ ] `obtaining.md`: "7 of the images" are 5 images and 2 bundles; the tables have no lineage column, although the text promises one.
  - [ ] `points-of-no-return.md`: the introduction says no firmware file reopens a door; #3 says a downgrade does.
  - [ ] `firmware/index.md:19, 48`: "every build, 21 in all" counts rows. 59.00.561 EU `[A-21]` is missing from the data; adding it changes the literal `21` in `tools/verify-data.mjs`. 56.00.521 is not "the one version" for ID7 from USB.
  - [ ] Say that the revision letter may or may not appear on the car's screen: pages show it both ways.
  - [ ] Bench costs in dollars too: used units from $125 `[A-04]`.

- [ ] **#13** Explain the words and the symbols (R3 · M)
  - An owner meets "ID7", "serial", "mp3 method", "CMU" and "tweak" in the table that decides their route, with no definition. ⚠️ and ❓ carry the confidence of every claim and are explained only in the repository.
  - [ ] A short "words you will meet" box on `/guide/`, from `glossary.ts`.
  - [ ] `GlossaryTip` at first use on the five guide pages. First make it work on touch and keyboard: today it is an `<abbr>` with a `title`, which shows nothing on focus or touch, although `03` says it links to the glossary.
  - [ ] One line in the notice of each step: ⚠️ one report only, ❓ sources disagree. Give screen readers the words.
  - **Done when:** someone outside the project reads `/guide/` and can say which route is theirs and why.

- [ ] **#14** Say each thing once (R3 · S)
  - [ ] The four firmware thresholds are told in full on three pages, twice with the same diagram. Keep `points-of-no-return.md`; reduce the others to two sentences and a link.
  - [ ] The preparation list appears four times across steps 1 and 2. Step 2 keeps one gate: a link to the step 1 checklist, the original hub, the timer.
  - [ ] `recovery/index.md:45-54` repeats the box above it: keep only the causes.
  - [ ] The full "nothing here has been tested" box is on eight pages: the hub, the five steps, `/recovery/` and `/recovery/downgrade`. Shorten it as decided in Q9. At least one line stays on each: `08a` to `08c` and `12` require it.
