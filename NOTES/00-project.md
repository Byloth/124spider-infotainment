# 00 — Project: notes

Journal of the decisions that concern the whole project. Append at the end; never edit an entry. To correct one, add a
new entry that refers to it. Decisions about the review of December 2026 are in [`13-review.md`](13-review.md).

## 2026-08-23 to 2026-10-01 — The log kept while the site was written

These entries were written in the *Status* section of `CLAUDE.md`, and are kept as they were. Counts, file names and the
state of the pages are those of each date.

- 2026-08-23: repo bootstrapped; **research phase complete** — five consolidated docs in `research/`,
  ~430 archived pages, ~11 GB of binaries collected and hashed.
- 2026-08-23: **EU and ADR firmware acquired and hash-checked** (the long-standing blocker); tweak scripts
  reviewed by hand (see `research/PROCEDURE-DRAFT.md` §4b — corrected 2026-12-29); a document previously recorded as
  lost was recovered; ND workshop-manual trim sections mirrored (HiDrive confirmed dead).
- 2026-08-23: **VitePress scaffold in place** — structure, navigation, 27 stub pages. No content ported.
- 2026-08-24: **the substrate is complete** — toolchain (bun, TS 6, ESLint 10, husky), theme foundation,
  seven data modules, 16 components, four logic modules and eight diagrams, with **91 Vitest tests**.
  The backlog lives in `TODOs/`; `TODOs/README.md` is its index and its current-state summary.
  Everything a page needs now exists; the pages themselves are still stubs.
- 2026-08-25: **the security section is written** — `/security/` and `/security/link-safety`, the first
  two real pages, plus `SourceCite` and `LinkTable`. 105 tests. Writing them found a live bug: the site
  was rendering a clickable link to a page on the hijacked domain because that page's own status was
  merely `dead`; the check is now on the host.
- 2026-08-27: **the firmware section is written** (`TODOs/06`) — the four `/firmware/` pages: the version
  matrix (mounts `FirmwareMatrix`; weight-bearing rows anchored `#v70-00-100a` etc.), regions and file
  naming (`VersionDecoder`), points of no return (the four thresholds + `VersionTimeline`, classic rule
  vs. the 2025 mp3 nuance with confidence intact), and obtaining and verifying (per-region sourcing,
  hand-written MD5/provenance tables + `HashTable`/`HashVerifier`, the H2testw USB-stick test, the EU
  corroboration-not-independence caveat). No new data or components — data-derived tables are left to the
  components (SSR-rendered = the no-JS baseline) rather than hand-duplicated. File 06 is `[~]` for one
  cross-cutting item: anchoring every matrix row waits on the pages that will cite them.
- 2026-08-27: **the guide / "Start here" section is written** (`TODOs/07`) — five pages: overview (what
  the upgrade is, gain/lose, time/cost, the dealer warning), eligibility (7″-only, reading the version,
  the ❓ unconfirmed 70.00.100-over-Fiat-59.00.563 flash), what you gain and lose (three tables incl. the
  VIN-check nav explanation and the un-pair-before-flashing note), risks (the four one-way doors +
  `VersionTimeline`, the brick mechanism explained, recovery cost, reversibility), and the **new**
  `guide/route` (mounts `RouteWizard`, then a full static route table + per-route `RouteBranch` cards with
  copyable fenced summaries — the wizard renders no table and points to it). `route.md` registered in the
  `/guide/` sidebar. No new data/components; 105 tests green.
- 2026-08-27: **the site is set up to publish.** `.github/workflows/publish.yml` deploys to GitHub Pages
  on every push to `master`; `base` moved to `/124spider-infotainment/` (with the `SourceCite` `withBase`
  fix and a sitemap); `package.json` repackaged under `@byloth/` (v0.1.0, Apache-2.0, authored metadata);
  root `README.md` + `LICENSE` added; the homepage now states plainly that the guide is in progress and
  nothing is hardware-tested yet. **One-time manual step still required: set the repo's Pages source to
  "GitHub Actions."** (The domain-less source URLs flagged here were fixed on 2026-09-23 — see below.)
- 2026-08-27: **the site has a logo.** An original red-and-cyan scorpion mark (evokes the Abarth heritage
  without replicating any trademark; a generic phone→car connectivity glyph stands in for CarPlay/AA)
  lives at `docs/public/logo.png`, wired into the home hero. Favicons (`favicon.ico` + 16/32 PNG +
  `apple-touch-icon`) were generated from it and referenced in `config.mts` head with the base prefix
  (VitePress does not base-prefix head hrefs — `BASE` const added). The hero glow gradient in
  `theme/style.css` was retuned from red-on-red to the logo's sampled red (`#d11a1f`) → cyan (`#0fbfd6`).
- 2026-08-28: **source F-62 registered** — `silverchris/mazda-cmu-documentation` (CMU reverse-engineering docs,
  markdown tree archived under `research/archive/github-silverchris-…/`). Annotated: the `.up` container format and
  JCI certificate chain (every `.up` was always signed — .367's wall is the removed credentials, not new signing;
  layout confirmed against the held EU failsafe), the failsafe/boot-select mechanism behind the brick recovery,
  a build-date/SWI-part-number table for five NA builds (`FIRMWARE-MATRIX` §1a — 59.00.546 has no CarPlay/AA
  component at all), and a new ❓ contradiction on serial pin polarity (2S/2T TX vs RX) in `OPEN-QUESTIONS` 10a.
- 2026-08-28: **clone-hub variants documented** — E-44…E-48 (three mazda3revolution threads via Wayback, the CARABC
  listing and manual): the P2/P3/P3.1/P3.2/P3B table in `INVENTORY.md` §6.1, the "old P3 vs new P3" ambiguity, and
  OPEN-QUESTIONS 10c (74.00.200+ vs 70.xx for wireless boxes). Field log updated with the maintainer's CARABC P3.
- 2026-09-23: **every source `url` is now one absolute URL.** The parser had carried the registry's
  abbreviations into `sources.ts` — 113 of 178 `url`s were relative paths, `…`-truncated slugs,
  "a ; b" pairs or placeholders like "(various)", each rendering as a 404 href. Full URLs were recovered
  from `research/raw/` and the archive's canonical links; multi-page entries keep the first page listed;
  seven placeholder entries lost the field. A data invariant now rejects anything but a single absolute
  http(s) URL. Found alongside it: `SourceTable` linked five `mazdatweaks.com` sources without the
  `isHostile()` check (live on the published `dev/components` gallery) — fixed and tested. 108 tests.
- 2026-09-23: **bundled sources split, nothing dropped.** The URL pass above had kept one page where an entry
  named several. Twelve such ids (A-32, B-28, D-03, D-11, D-13, D-14, D-21, E-25, E-34, F-38, F-52, F-54) are
  now one source per page with a letter suffix (`F-54a` #47, `F-54b` #135); the bare ids are gone outside
  `research/raw/`, and every citation was re-attributed by reading its sentence. D-04 stays one source (one
  PDF, two hosts): the MediaFire copy returns through a new `mirrors` field. The id regexes and `normalise()`
  (which `parseInt`-ed the suffix away) now keep the letter. 225 entries in `sources.ts`, 111 tests.
- 2026-09-23: **the procedure hub is written** (`TODOs/08a`) — `/procedure/`: the four routes as a static
  table, the order-of-operations rule (firmware first with the old hub fitted, hardware last) quoted from
  Mazda verbatim (checked against the archived `E-21` listing, which reproduces Mazda's text), the ⚠️
  unresolved old-hub-vs-USB-keyboard question flagged where it bites, one `RouteBranch` per route laying
  out its path through the five steps (the 70.00.367 / 74.00.230 / 74.00.310+ downgrade options split per
  build, not lumped), `RouteComparison`, and the dealer caution. No new data or components.
- 2026-09-24: **step 1 · Prepare is written** (`TODOs/08b`, first half) — `/procedure/prepare`: the files per
  route (hashes left to `/firmware/obtaining`), the stick rules + owner-reported good/bad sticks, the
  pre-flash list as prose and a `StepChecklist`, the ❓ tweaks-left-installed contradiction (the research
  docs called those two cases "bricks"; the raw rows are *failed updates* fixed by removing the tweaks —
  corrected in `PROCEDURE-DRAFT` §2 and `OPEN-QUESTIONS` #21), and ID7 install with dialog wording **quoted from `tweaks.sh` in the held package** (title
  "Tweaks Selection for AUTORUN", text "Choose Installation Method" — both community versions were right).
  To be reviewed by the user before `flash` is started.
- 2026-09-25: **step 2 · Flash is written** (`TODOs/08b` done) — `/procedure/flash`: Mazda's 30-step procedure
  (F-49, read from the archived text) glossed step by step with its step numbers, incl. the two 3-minute CMU
  sleeps and "Please restart → do not restart"; the pedal rule (Mazda's 25-min reminder equals the timeout, so the
  site keeps 20) + `FlashTimer`; `FlashSequence` checked against F-62/F-19 (stands); expected Mazda-looking result
  per market; the ROOM-fuse recovery verbatim; a failure-symptom table; per-route blocks — the serial route
  re-flashes 335/352 with the `XX` folder and pastes the ID7 v2 command before reboot (C2-09 text), the mp3-only
  route is split by build. **New gap:** no source says which fuse is "ROOM" on a 124 (`OPEN-QUESTIONS` 18a).
- 2026-09-25: **step 3 · Rebrand is written** (`TODOs/08c`, first page) — `/procedure/rebrand`: the seven
  prompts quoted from the held `MazdaToFiatV70AIO/tweaks.sh` (prompt 7 is a *debug copy*, not a backup; prompt
  6 reuses the nav dialog's title; a failed version check renames the script to `_tweaks.sh` — draft §4
  corrected); ID7 USB, mp3 (B-04 steps) and serial (F-51 wiring, `#serial-console`, which the flash page's
  serial route now links) blocks; the 335/352 (C2-12) and 74.00.324 (B-04) edits with line numbers checked
  against the held file; 70.00.367 flagged as this project's reading of the script; the v74 language gap
  (B-01 comment, 2026-07); the AIO 1.51 danger block (A-04, F-06).
- 2026-09-25: **step 4 · Hardware is written** (`TODOs/08c`, second page) — `/procedure/hardware`: 68wooley's
  step list (A-01) keyed to the circled item numbers on Mazda's sheet (E-08) with the 124's two one-piece
  deviations, the AT knob, the blue-GPS-plug danger block, the hub swap and cabling, test before reassembly,
  RHD, and the post-install non-faults. `PartFinder`, `TrimOrder`, `HubWiring` mounted (both diagrams
  checked against the E report; they stand). Found alongside it: 25 data fields rendered as plain text still
  carried markdown (`**not VIN-locked**` showed literally) — stripped, and a new invariant rejects it. 112 tests.
- 2026-09-25: **step 5 · Verify is written; the procedure section is complete** (`TODOs/08c` done) —
  `/procedure/verify`: the checks in driver's-seat order (version per market, failsafe/OS match, animation,
  wording, maps + GPS, BT name, CP/AA port), what stays Mazda (AA exit icon, no AA touch, iPhone's "Mazda",
  wireless CarPlay, languages outside the nine), a symptom → step table, and the keep-the-old-hub / no-dealer
  reminders. Steps 2–5 to be reviewed by the user before `09`.
- 2026-09-25: **`/hardware/` is written** (`TODOs/09`, first page): what the kit physically is (`HubWiring`),
  the 7-inch requirement, firmware first in Mazda's words, why Android Auto needs the hub too (E-10, E-06,
  E-01), and reversibility. `PartFinder` now renders each kit's `contents` and each price's `note` (the EU tape
  and manual numbers were invisible, and a reseller's price read like a genuine one); a component test checks
  that every part number, content line and price note reaches the markup. 113 tests.
- 2026-09-25: **`/hardware/part-numbers` is written** (`TODOs/09`, second page): a four-market summary table,
  `PartFinder` (SSR = every market), the hub's supersession chain and the revisions reported not to work, the
  cable set, ordering per market (NA kit vs EU/UK lines), where to buy genuine, and ❓ no 124 report for 9U0E.
- 2026-09-25: **`/hardware/oem-vs-clone` is written; the hardware section is complete** (`TODOs/09` done): the
  claims table with B/C strength (clone SD-nav/GPS failures fixed by a genuine 9U0D, E-17, as the finding that
  matters for a 124), the clone P-code table (E-44…E-48; "same code, different hub"), the ❓ wireless-hub
  firmware dispute (B-16 vs E-45/E-48), and the site's recommendation labelled as such. `OPEN-QUESTIONS` 10c
  corrected: 74.x no longer costs tweak access outright (mp3 confirmed on 74.00.324/311).
- 2026-10-01: **`/recovery/` (troubleshooting) is written** (`TODOs/10`, first page): the brick triage first,
  eight common faults written out (each linking to its catalogue entry), things that are not faults, then the
  full catalogue through `SymptomTree` — now grouped by phase, with per-entry anchors (`#<failure id>`,
  `#phase-<phase>`) and `SourceCite` sources (it showed none before). `failures.ts`: the stale "two bricks"
  caveat corrected to match OPEN-QUESTIONS #21; two 124-forum rows added (AA no sound with the
  touchscreen tweak, A-01; no sound after the hub install, A-25) → 21 entries, `verify-data` expects 19 + 2.
  Found while writing: no source shows a tested way out of a *reinstall certificate failure after the
  failsafe* — the page says so instead of recommending Mazda's ignition-off recovery as safe. 116 tests.
- 2026-10-01: **`/recovery/downgrade` is written** (`TODOs/10`, second page): the "down does not give back tweak
  access" headline, the two walls (`DowngradeWalls`, first mounted here), every documented path
  (`DowngradeMatrix`), the three ways out of a dealer-flashed 367 with costs and no winner, the ❓ file-order
  dispute with no recommendation (moot from 335 on: single package), the ⚠️ old-hub question (A-05, once read as
  evidence, was a bad stick), and no road back to Fiat. The matrix rows moved out of the component into
  `firmware.ts` as `DOWNGRADE_PATHS`, each with `sourceIds` (it cited nothing), plus a same-version-reinstall row.
  **Found:** the diagram named the v74 wall `74.00.311A` (the row's `id`) while every source and page says
  74.00.310 — `logic/bands.ts` now has `floorName()` (lowest build in the row's `label`), tested. 118 tests.

## 2026-12-29 — The project follows the project method in full (Q7)

- **Was:** a roadmap in `TODOs/`, and a dated log inside `CLAUDE.md` that every session had to read.
- **Now:** design documents in `design/`, the roadmap in `TODOs/`, this journal in `NOTES/`, and in `CLAUDE.md` only what
  lasts. `design/` is outside `docs/` because `docs/` is the published site.
- **Why:** the log had grown to almost half of `CLAUDE.md`, and the reasons behind the decisions were mixed with progress.
- **Decided by:** the author, answering Q7 of the review.
- **Considered:** the minimum, a journal without a vision or design documents, which the review proposed. The author chose
  the full method.

## 2026-12-29 — Commits and pushes are autonomous while the plan of the review is carried out (Q1)

- **Now:** small commits by topic, only when every check passes, and a push at the end of each milestone. A finished page
  is published the same day.
- **Why:** corrections to safety instructions had been waiting on `master` while the site still showed the old text.
- **Decided by:** the author, answering Q1.

## 2026-12-29 — The research archive is private, and left the history (Q3, 13f #3)

- **Was:** `research/archive/`, 567 files and 183 MB of other people's pages and documents, in the public repository.
- **Now:** in the private repository `Byloth/124spider-infotainment-archive`, cloned at the same path and ignored here.
  `research/ARCHIVE-MANIFEST.tsv` lists every copy with its address and SHA-256. The history of the public repository was
  rewritten without the files: the 51 commits kept their dates, messages and authors and have new ids.
- **Why:** the archive republished Mazda's manuals and forum posts, while `downloads/` was kept out of git precisely to
  avoid that. Removing the files without touching the history would have left them one click away.
- **Decided by:** the author, answering Q3. The rewriting was their choice over the proposal, which left it open.
- **Learned:** a clone made before that day must be thrown away and cloned again. Commits of the old history can stay
  reachable by id on GitHub until it collects them; only its support can remove them sooner. The old history is kept
  outside the repository, with the table from old commit ids to new ones.
- **Learned:** saved pages carry their scripts. The copy of the hijacked `mazdatweaks.com` loaded five from the
  hijackers. Removing `<script>` was not enough, because preloads remained; each page now carries a policy that blocks
  every request, checked on all of them.

## 2026-12-29 — Two licences (Q2, 13f #2)

- **Was:** the footer said CC BY-SA 4.0 and MIT; `LICENSE`, `package.json` and `README.md` said Apache-2.0 for everything.
- **Now:** the writing under CC BY-SA 4.0 (`LICENSE-CONTENT`), the code under Apache-2.0 (`LICENSE`), and a test that
  compares the places where it is stated.
- **Decided by:** the author, answering Q2.

## 2026-12-29 — GitHub, outside this code (Q13)

- Dependabot alerts are on for this repository. `byloth.github.io` has a `robots.txt` that points at this site's map,
  because crawlers read that file only at the root of an address.
- **Decided by:** the author, answering Q13.

## 2027-01-01 — The firmware `.up` packages are opened

- **Was:** the official `cmu150_*.up` firmware packages were treated as opaque. They are zip archives, but the
  payload is encrypted and no source records the password, so they were left unopened and only their entry lists
  (`unzip -l`) were read.
- **Now:** the project decrypts and reads them. The zip payload uses the legacy *ZipCrypto* cipher, which is weak
  and carries one fixed password shared by every Mazda `.up`; the content is recovered offline from known
  plaintext (each entry is a `stored` gzip stream with a predictable header), with no Mazda key — the private key
  is needed only to sign a package, never to read one. All eleven packages held are extracted under
  `downloads/firmware/extracted/` (git-ignored).
- **Why:** it is the same activity the project already does with the 56.x firmware read from the maintainer's own
  backup — observe Mazda's behaviour to write an independent replacement — applied to the versions we do not run.
  It lets the new system be designed against 70.x/74.x behaviour without flashing a newer Mazda build onto the one
  CMU. The work is on firmware lawfully held, on the PC, offline; nothing of Mazda's is redistributed.
- **The wall that stays:** no Mazda file is committed anywhere (the extracted trees are git-ignored), Mazda's
  assets are never reused, and the recovered keys/password are not written into any tracked file.
- **Decided by:** the author, reopening the earlier "leave the `.up` closed" stance explicitly.
- **Learned:** the manifests read directly — build dates (`PackageID` = build Unix time), the per-step
  `execute.ini` / `files.ini` indexes, and `passwdupdate/` confirmed as the step that rewrites `authorized_keys`
  and `passwd` (the serial/SSH lockdown). Recorded in `research/FIRMWARE-MATRIX.md` and OPEN-QUESTIONS 10b.

## 2027-01-01 — What 74 does with CarPlay, read under its pages

- **Was:** written this same day from the pages alone: wireless CarPlay in 74 explained the warning about 74.00.331, because
  it takes the one Wi-Fi radio that the tweaks change too; and Mazda had never made wireless Android Auto for this unit.
- **Now:** the programs under the pages were read. Wireless CarPlay starts only on a newer board and with one hub. The
  warning about 74.00.331 is unexplained again. The Android Auto service of 74 holds a session over Wi-Fi that nothing
  was seen turning on. `FIRMWARE-MATRIX` §1 and §5 say so.
- **Why it matters here:** nobody should flash 74 for wireless CarPlay on a unit of the older kind.
- **Not changed yet:** the pages of the site say that Mazda never offered wireless CarPlay for this unit. It is true for the
  older board. Whether to say more is to be discussed.
- **Decided by:** the author, in session.
