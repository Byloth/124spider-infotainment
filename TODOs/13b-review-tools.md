# 13b — Review: the interactive tools

The timer, the wizard, the version decoder, the filters and the hash check. The code is clean; the faults are in
what the tools say once a reader has used them, a state that no test covers. The approach is the same throughout:
move each decision into a pure function in `docs/.vitepress/logic/`, test it there, and leave the component to
render the result. Milestones are in [13-review.md](13-review.md).

---

- [~] **#1** Rebuild the pedal timer on the clock (R1 · M)
  - `FlashTimer.vue:22-52` subtracts 1 per interval callback and never reads the time. With the page suspended for 18 minutes it shows
    19:59. The car cuts the power at 25. At zero the large figure jumps back to 20:00 while the instruction to press is small text
    below it. "Done — reset" resets nothing. Leaving the page loses the countdown. `03` marks it "Audible"; it has no sound.
  - [x] `logic/pedal-timer.ts`: given a deadline and the current time, return the time remaining, whether it is overdue and by how much,
    and whether 25 minutes have passed.
  - [x] The component stores a deadline with `useStorage`, and recomputes every second and on `visibilitychange`. It ignores a stored deadline more
    than an hour old.
  - [x] Show the wall-clock time of the next press ("next press by 14:35"). It stays correct even on a frozen page.
  - [x] Overdue: replace the figure with **PRESS THE PEDAL NOW** and the time overdue. From 25 minutes: "the car may already have cut the power".
  - [x] One button, always available while running: "Pedal pressed", which starts 20 minutes from now.
  - [x] On Start, and again each time the page becomes visible while the timer runs, ask for a screen wake lock: the browser drops it when the page is
    hidden. `useWakeLock` in the installed `@vueuse/core` does this. If it is refused, say so. Also prepare a tone, use vibration where it
    exists, and put the time in the tab title.
  - [x] Add to the notice: a hidden tab or a locked phone may not alert you at all.
  - **Done when:** the unit tests cover a clock jump to 18, 21 and 26 minutes and a late press; the author has started it on a real phone, locked the phone for
    two minutes and compared it with a watch. Use the live address: the wake lock needs HTTPS. Leave this `[~]` until then, and do not use
    `docs:dev --host` (see `13e #4`).
  - *Missing: the test on a real phone, on the live address.*

- [x] **#2** Look versions up by number, not by searching a label (R2 · M)
  - `logic/route.ts:36` tests `f.label.includes(version)` with the revision letter attached. `59.00.502A EU N`, the example printed on
    `/guide/eligibility`, gets no route. Of the 30 builds named in the labels, 23 fail with the letter A and 6 fail without one (56.00.513, 59.00.540, 59.00.545, 59.00.546, 70.00.137, 70.00.150).
    Builds inside a named range, such as 59.00.443, fail too.
    `VersionDecoder.vue:18-19` and `FirmwareMatrix.vue:31-33` use similar searches, so factory builds 56.00.530 and 59.00.563 are never marked "your car".
  - [x] `firmware.ts`: add `covers`, a list of inclusive build ranges without letters. Ranges also express `59.00.441 – 59.00.449` and `55.00.7xx`.
  - [x] `logic/lookup.ts`: `firmwareFor(version)`, comparing `versionOrdinal`. Use it in the three places.
  - [x] When a string parses but no row covers it, say so: "This site has no information about 70.00.341", with the nearest rows and a link to the matrix.
    Keep refusing to guess.
  - [x] `parseVersion`: accept `-`, `_` and `,` as separators (owners write `56.00.521-EU`), and firmware filenames, which `regions.md:101` invites readers to
    paste.
  - **Done when:** a table test resolves every build named in any label, bare and with a letter; every version string quoted in `docs/**/*.md` resolves, except a short tested list (`74.00.200`, a threshold;
    `70.00.21`, Mazda's spelling; `31.00.100A`, quoted from Mazda; the families `59.00.5xx` and `59.00.xxxx`); `99.00.999` does not.

- [x] **#3** Give each route its own files (R2 · M)
  - `RouteWizard.vue:13-22` filters on market and `70.00.100` only. Cars on 74.00.310 or later are offered firmware they cannot install. Cars on 335/352 are offered the
    flash that does not help them. Cars already on 70.00.100 are offered a needless one. `MazdaToFiatV70AIO.zip`, which every route needs, is never listed.
  - [x] `logic/advice.ts`: `adviceFor(profile)` returns the route, what to flash (`two-file`, `single-file`, `none`, `choice`), the files, the warnings
    and the next page. `procedure/flash.md`, "What your route changes", is the specification. Read the kind of flash from `packaging` in `firmware.ts`.
  - [x] Include the tweak packages and the mp3 payload. Where the project holds no file (335/352), print the filename pattern and say that no hash is held.
  - [x] A 3-inch display gets the ineligibility message only: no route, no files, no "your route" badges on other pages.
  - [x] Japan gets the notice from `13a #11`, not an empty list.
  - [x] Use `COMMUNITY_TARGET` instead of the literal version.
  - [x] Generate the copyable summaries in `guide/route.md` from the same function, or test them against it.
  - **Done when:** a test over every firmware row × ID7 state × market finds the 70.00.100A pair at or above 70.00.335 only as an option labelled *downgrade*, and never from
    74.00.310 up; `none` for 70.00.100; and never an empty answer without a reason.

- [x] **#4** Say the right thing when ID7 is already installed (R2 · S)
  - A car on 59.00.502 to 70.00.130 with ID7 (to 70.00.150 once `#2` is done) is told "Install ID7 from USB, then flash". That install fails on those builds. The static table on
    `/guide/route` has no row for this case, although the page says it covers everything the wizard says.
  - [x] A separate label for the same route: "ID7 is already there: flash, then rebrand from USB". On 70.00.100: "go to step 3".
  - [x] Add the row to the tables in `guide/route.md` and `guide/eligibility.md`, using the wording on `/procedure/`. Extend the ranges to 70.00.150 there
    and in `procedure/index.md:30-35`. Correct "all four starting situations".
  - [x] Builds of unknown status (70.00.000, 110, 120, 130, 137, 150) keep the route and gain a ⚠️.
  - **Done when:** "Install ID7" appears only where the data says USB tweaks work out of the box, and every wizard result has a matching static row.

- [x] **#5** Make the wizard answer when the questions are answered (R2 · M)
  - With all five questions answered no route appears until "Remember this for the rest of the site" is pressed, a button that reads like a preference. With the hub fitted, a box says
    "Answer the questions above" and already lists files. The embedded decoder
    computes its own route with ID7 unknown, so two different routes can be on screen.
  - [x] Inside the wizard, take the version as soon as it parses, and hide the decoder's own route line. On standalone pages, the decoder uses the saved ID7 answer or says "assuming no ID7".
  - [x] Fill the version field from the profile on return.
  - [x] Always show the result box, with what is still missing. Give it `role="status"`, a link to step 1 and an always visible reset. Add "I do not know" to the market question.
  - [x] Fix `Recorded: 74.00.324A EU N , EU.` (stray space).
  - **Done when:** five answers give one route with no extra click, and the decoder and wizard agree for every row × ID7 state.

- [x] **#6** Let "All" mean all (R2 · M)
  - `FirmwareMatrix.vue:17` falls back to the saved market when the filter is empty, so the menu reads "All" and shows 19 of 21 rows for NA and EU, 18 for ADR, 6 for Japan. `HashTable`
    filters without saying so. `PartFinder` says so, but offers no way to clear the filter. The pages promise the opposite, and it breaks the project's own rule that components never gate.
  - [x] `useMarketFilter()`: a visible choice of all, NA, EU, ADR and JP, started from the profile after mount and changed locally. Use it in the three tables.
  - [x] When it is on: "Showing EU, from your saved car · show all".
  - [x] Delete `MarketSelect` if this replaces it. No reader page mounts it.
  - **Done when:** with a stored profile, choosing All shows every row in all three tables, and the sentences in `firmware/index.md:32`, `obtaining.md:69` and `PartFinder` are true.

- [x] **#7** Catch a market that contradicts the version (R2 · S)
  - A profile with market EU and version `70.00.100A NA N` renders the EU files without comment (`logic/profile.ts:28-37`).
  - [x] Expose the conflict from the profile. The wizard then shows a danger block and no files until it is resolved.
  - **Done when:** a test covers the comparison and the block.

- [x] **#8** Make the hash check say "do not flash" when it should (R2 · M)
  - A corrupt file named `cmu150_EU_70.00.100A_failsafe.up`, whose hash the site holds, gets "Not a file this site knows about. That is not necessarily bad". An NA image is accepted for a
    reader whose car is EU, with no mention of the market.
  - [x] `logic/verdict.ts` returns `match`, `wrong-market`, `corrupt` (a **firmware** file with a known name and a different hash; ignore a ` (1)` suffix), `other-version` or `unknown`.
    `wrong-market` and `corrupt` are danger boxes that say "do not flash this". Show both sizes when they differ.
  - [x] `other-version` is for a tweak package or document with a known name and a different hash: a warning, "a different version from the one this project checked". Authors update their
    packages, and the hash of a GitHub branch archive changes with every commit. Calling a good download corrupt is what `sha256.ts:12-14` says must never happen.
  - [x] Keep the calm text for truly unknown files, without "a file renamed along the way": renaming does not change a hash. Show the market and the status of a match.
  - [x] Cancel button, and stop reading when the page is left. Clear the field after each run, so that the same path can be picked again. Add `role="progressbar"` and a live region.
  - [x] Optional, as a separate diff. `logic/sha256.ts`: process whole blocks straight from the chunk, with 32-bit integers. Two prototypes ran about four times faster with correct digests. Time a 2.3 GB file again and correct "a minute" in
    the comment and "three minutes" on the page.
  - **Done when:** one unit test per verdict, one for abort, the existing digest tests, and #10's length test pass.

- [x] **#9** Do not call the thinnest option the only one (R2 · S)
  - On 70.00.367 the wizard says "the mp3 method is the only way in". The project's data has a **confirmed** route (downgrade to 352 or 335) and one report for mp3. `/procedure/` and `/recovery/downgrade` present both.
  - [x] Give the warning per build: 367 names both with their confidence; 74.x keeps "only". Correct `guide/route.md:34`, `guide/eligibility.md`, `procedure/index.md:35, 128-129` (which contradicts
    its own page) and the comment at `route.ts:43-45`. Check `rebrand.md:240` and `firmware/index.md:82`.
  - **Done when:** a test requires the warning to mention every method that `otherRoutes` lists for that build.

- [x] **#10** Test what can actually go wrong (R2 · M)
  - Five deliberate mutations of the route logic pass all 118 tests: (1) drop `|| f.label.includes(version)` in `route.ts`; (2) move the 59.00.502 threshold to 59.00.440; (3) move the
    70.00.335 threshold to 70.00.110; (4) send builds above 335 without ID7 to `mp3-only`; (5) send 74.00.230 to the serial route. A mutation that would report every file over 512 MB as unknown also
    passes; the test named "larger than 512 MB" feeds 4 MB. No test renders a component with a stored profile.
  - [x] Route: check consistency with the matrix fields (`usbTweaksOutOfTheBox`, `otherRoutes`), which restates no data value and so respects the rule in `03b`.
  - [x] SHA-256: extract the length field and test it at 0, 2²⁹ − 1, 2²⁹ and 2,355,206,863 bytes. Rename the misleading test.
  - [x] No-JavaScript rule: `RouteBranch` renders its slot undimmed; `FirmwareMatrix` every row; `HashTable` every hash; `RouteWizard` its fallback text.
  - [x] The profile's decisions as a pure function, tested.
  - **Done when:** each of the five mutations breaks a test (after `#2`, the first becomes "break `firmwareFor`"), and so does replacing `Math.floor(bitLength / 0x100000000)` with `0` in
    `sha256.ts`.

- [x] **#11** Survive a wrong stored profile (R2 · S)
  - `[]` or `{"version":123}` in `localStorage` makes `parseVersion` throw during render. Nothing writes that today; a change of the profile's shape would.
  - [x] Pass `useStorage` a `serializer` whose `read` parses safely and keeps only fields of the right type and known values. `mergeDefaults` is not enough: it runs after parsing, and is
    skipped for changes made in another tab.
  - **Done when:** a unit test covers malformed JSON, `null`, an array, wrong types and unknown values.

- [x] **#12** Do not offer controls that cannot work (R2 · S)
  - Without JavaScript, or when a script fails to load, `/procedure/flash` shows "20:00" and a Start button that does nothing, and `/firmware/obtaining` shows a file field and "roughly three minutes".
  - [x] One `useReady()` helper for the flag that several files now build by hand. Until ready, the timer says "This timer needs JavaScript. Set a 20-minute alarm on your phone", and filters, buttons and the file field are disabled.
  - **Done when:** the server output of these components contains no enabled button, select or file field.

- [ ] **#13** Remove duplicates and dead code (R2 · S)
  - [ ] `VersionTimeline.vue:15-21` has its own `versionOrdinal`, which returns `0` where the shared one returns `NaN`. Import it, and derive "Four thresholds" from the data.
  - [ ] `RouteComparison` says ID7 is "Only installable while still on 56.x"; the data says below 59.00.502.
  - [ ] `D-01` is `bot-blocked` in `sources.ts` and `alive` in `links.ts`, for the same address.
  - [ ] Delete what the tasks above leave unused: `FIRMWARE_ARTIFACTS`, `PROBLEM_SOURCES`, `failuresByPhase`, `partsForMarket`, `useProfile().known`, `ROUTES` in `route.ts`, and the fields `factoryOn` and `vendor`.
  - [ ] `theme/index.ts`: the comment promises global registration for components used on three pages or more. `SourceCite` is on 22 and is imported per page, which is the better choice. Correct the comment.
  - **Done when:** no exported name in `data/` or `logic/` is without a user outside the tests.
