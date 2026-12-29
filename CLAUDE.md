# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A single, versioned, **English-language** knowledge base (eventually a VitePress site) that collects
*everything* needed to upgrade the infotainment unit (CMU, "MZD Connect" / Mazda Connect — the same
Johnson Controls unit used in the Mazda MX-5 ND) of the **Fiat / Abarth 124 Spider (2016–2019)**
from the stock Fiat firmware (59.xx.xxx series) to Mazda firmware 70.xx.xxx so that **Android Auto and
Apple CarPlay work**, including:

- the CarPlay/AA **USB hub retrofit kit** (Mazda `00008FZ34` / hub `TK78-66-9U0C`, OEM and clones);
- the firmware packages themselves, **per market** (EU / NA / ADR / JP …), failsafe + main files;
- the **required** tweaks only (for now): ID7 autorun / serial backdoor, the Fiat logo + factory
  navigation fix for v70 (Ameridan's `MazdaToFiatV70AIO`), anything else needed for a *complete and
  working* upgrade — not cosmetic/feature tweaks;
- rollback / downgrade paths, failure modes (brick, black screen), troubleshooting;
- **verified binaries**: every file hashed (SHA256) and malware-scanned, collected locally first;
  where/how to publish them is an open decision (Mazda firmware is proprietary — takedown risk).

Audience: 124 Spider owners only (Mazda owners go to a dealer). Mazda MX-5 ND / MZD sources are
used freely because the hardware and firmware are shared.

**The documentation is generic by design.** It must serve every 124 Spider owner equally: all markets
(EU / NA / ADR / JP) and every starting firmware, with no route privileged because it happens to match
one particular car. Do not tailor procedures, examples or defaults to the maintainer's vehicle, and do
not treat any fact about it as a prerequisite for writing a page.

The maintainer does own an EU Abarth 124 Spider (retrofit kit not yet fitted), and it will eventually be
the first real-world test. That is **a separate task, to be started only once the documentation site is
finished** — deliberately kept out of this one. Nothing can be verified on hardware by Claude in any case.

## Hard constraints / ground truth to keep in mind

- Firmware is **region-locked**; files carry a region suffix. Wrong region = brick risk.
- Mazda **70.00.335+ neutralises the ID7 tweak / serial access**; 70.00.367 cannot be serial-enabled
  at all (updates are signed). Classic rule: without ID7 installed beforehand you can no longer
  side-load the logo/nav fix. **Nuance discovered in research:** since 2024–25 the "mp3 method"
  (`mzd-evo/mzd-connect-1-root` payload + USB keyboard → JCI terminal) runs the tweaks with neither
  ID7 nor serial — confirmed on 70.00.100 and 74.00.324, thin evidence elsewhere. State both, with
  confidence levels. See `research/FIRMWARE-MATRIX.md` §4.
- Fiat-specific 59.00.5xx firmware newer than the factory one exists (e.g. 59.00.562/563-NA) and is
  reported to break CarPlay/AA compatibility — treat "latest Fiat firmware" as a trap, verify.
- Online sources are decaying (dead links, re-hosted/"hacked" files). Every source must be archived
  (Wayback / local copy) and every file hashed. Never present an unverified file as verified.

## Repository layout

```
CLAUDE.md                  – this file (keep it updated when scope/layout/status changes)
research/
  SOURCES.md               – deduplicated master source index ([A-nn]…[F-nn]), link status, trust level
  INVENTORY.md             – every file/artifact + hardware part numbers; what we hold and its status
  FIRMWARE-MATRIX.md       – version × region matrix, upgrade/downgrade rules, points of no return
  PROCEDURE-DRAFT.md       – reconstructed end-to-end procedure (route table, flash, tweaks, hub,
                             troubleshooting, rollback) — untested on hardware
  OPEN-QUESTIONS.md        – blockers, contradictions, lost material, what only the car can answer
  MAINTAINER-CAR.md        – field log for the maintainer's own car (hardware bought, observations, what was
                             done); cite as [MC]; the only place car-specific facts live — never a site default
  raw/                     – the seven per-theme research reports (A,B,C1,C2,D,E,F) these were built
                             from; keep them, they hold the per-post detail the summaries drop
  ARCHIVE-MANIFEST.tsv     – path, SHA-256, sources and address of every archived copy; written by a tool
  archive/                 – git-ignored: the private repository 124spider-infotainment-archive, cloned here
                             (567 files, 183 MB). Other people's material: never commit it to this repository,
                             never open its pages in a browser
downloads/                 – git-ignored binaries; CHECKSUMS.sha256 + README.md are tracked
  firmware/NA/             – 7 NA .up files straight from Mazda's dealer CDN (2.8 GB)
  firmware/EU/, ADR/       – 70.00.100A failsafe+reinstall pairs, hash-checked (+ source bundles)
  ameridan/                – the 12 MediaFire tweak packages + Mazda's update-procedure PDF
  tweaks/                  – ID7_Recovery_XX.zip, mzd-connect-1-root-main.zip
  guides/                  – 68wooley's PDF guide zip
docs/                      – the VitePress site (reader-facing)
  .vitepress/config.mts    – nav, per-section sidebars, local search, footer disclaimer
  .vitepress/data/         – seven typed modules: firmware, files, sources, failures, links,
                             parts, glossary. Plain `.ts` — a `*.data.ts` name would make VitePress
                             treat them as build-time loaders needing a `load()` export.
  .vitepress/logic/        – pure functions, no Vue: version parsing + `versionOrdinal`, route
                             derivation, the firmware band partition, incremental SHA-256
  .vitepress/theme/        – index.ts (extends DefaultTheme), style.css (brand tokens),
                             components/ and components/diagrams/ — via the `@theme/*` alias
  index.md                 – home
  dev/components.md        – unlisted gallery mounting every component and diagram
  security/                – the only section that exists nowhere else; the first pages written
  guide/ procedure/ firmware/ hardware/ recovery/ reference/
tests/                     – Vitest; data invariants, the resolvers, the logic modules, the diagrams
TODOs/                     – the backlog, one file per phase + README.md as the index
tools/
  vt-check.sh              – VirusTotal hash-lookup / URL-scan helper (needs VT_API_KEY)
  archive-manifest.mjs     – writes ARCHIVE-MANIFEST.tsv, or compares the archive with it (--check)
  verify-data.mjs          – checks the data modules against CHECKSUMS.sha256 and the research docs
package.json               – docs:dev, docs:build, docs:preview, lint, typecheck, test, verify:data
```

## The site

VitePress 1.6.4, **bun**, Node v24 via nvm. `bun run docs:dev` to serve, `bun run docs:build` to build.

- **Deploy: GitHub Pages, decided.** `.github/workflows/publish.yml` builds and publishes on every push
  to `master` (quality-gated: lint → typecheck → test → strict-link build, then the modern
  configure-pages/upload-pages-artifact/deploy-pages flow). The site is a project site at
  `https://byloth.github.io/124spider-infotainment/`, so `base: '/124spider-infotainment/'`. VitePress
  base-rewrites markdown links automatically; **component-authored internal links must prefix the base
  themselves via `import.meta.env.BASE_URL`** (only `SourceCite.vue` needed it — `withBase()` from
  `vitepress` is the idiomatic API but is unavailable in the bare Vitest SSR context, so the env var is
  used instead). A one-time repo setting is required: Pages source = "GitHub Actions".
- **Twenty-two of the 29 pages are written**; the rest are stubs. `/security/` + `/security/link-safety`, the
  whole `/firmware/` section (`index`, `regions`, `points-of-no-return`, `obtaining`), and the whole
  `/guide/` "Start here" section (`index`, `eligibility`, `what-changes`, `risks`, and the new `route`), and
  the whole `/procedure/` section (the hub plus steps 1–5: `prepare`, `flash`, `rebrand`, `hardware`, `verify`) and the whole `/hardware/` section (`index`, `part-numbers`, `oem-vs-clone`) and `/recovery/` (troubleshooting, downgrading) are finished prose. Every remaining stub carries a warning block pointing at its backing document — keep that
  warning until the page actually stands on its own, so an empty page is never mistaken for guidance, and
  delete it only in the commit that writes the page.
- **i18n**: English content stays at the root of `docs/` on purpose. VitePress keeps the root locale in
  place and gives other locales a subdirectory, so adding Italian later needs only a `locales` key.
- `bun run docs:build` fails on dead links by design — use it as the link checker.
- **`bun audit`, 2026-12-29:** two moderate advisories, both on `minimatch` under ESLint: a crafted pattern can slow
  the linter down. It only ever reads this repository. The published site is static and ships none of these packages.
  VitePress 1.6.4 asks for Vite 5, which has a critical hole when the dev server is exposed (`docs:dev --host`), so
  `package.json` overrides it with Vite 6; the pages built with either are identical. Dependabot alerts are on.

## Writing components (VitePress theme)

Established by reading `node_modules/vitepress/dist/client/theme-default/` — do not re-derive it.

**SFC block form — mandatory, no exceptions:**

```vue
<script lang="ts" setup>
</script>

<style lang="scss" scoped>
</style>
```

`lang` comes **before** `setup`; styles are always `lang="scss"` **and** `scoped`. SCSS is for nesting
and mixins only — colours and spacing come from CSS custom properties, which SCSS cannot read at build
time.

**Styling contract**

- Consume `--vp-c-*` tokens; **never hardcode a colour**. That is what makes dark mode free.
  Available: `--vp-c-brand-{1,2,3,soft}`, `--vp-c-bg{,-soft,-alt,-elv}`, `--vp-c-text-{1,2,3}`,
  `--vp-c-divider`, `--vp-c-border`, `--vp-c-gutter`, and the semantic scales
  `--vp-c-{tip,note,success,important,warning,danger,caution}-{1,2,3,soft}`.
  ⚠️ There is **no** `--vp-c-info-*` scale — "info" blocks use `--vp-c-default-soft`.
- **No radius or transition tokens exist.** Match the theme's literals: `8px` custom/code blocks,
  `12px` cards and badges, `20px`/`24px` pill buttons, and
  `transition: color .25s, border-color .25s, background-color .25s` (`.1s` on `:active`).
- **Callouts:** emit the theme's own markup instead of restyling —
  `<div class="custom-block warning"><p class="custom-block-title">TITLE</p>…</div>`.
  Modifiers: `info note tip important warning danger caution details`.
- **Cards:** copy `VPFeature` — `border: 1px solid var(--vp-c-bg-soft); border-radius: 12px;
  background: var(--vp-c-bg-soft)`, hover `border-color: var(--vp-c-brand-1)`.
- Globally registered, no import needed: **only** `Badge`, `Content`, `ClientOnly`. `VPButton`
  (`theme`, `size`, `text`, `href`) and `VPBadge` are importable from `vitepress/theme` — reuse them
  rather than writing new ones.
- Markdown content is wrapped in `.vp-doc`, so markup rendered from inside a `.md` inherits its heading
  borders, paragraph margins and link colours. Keep component markup in its own scoped styles.
- Icons: the theme masks any `.vp-icon` / `.vpi-*` element with `background-color: currentColor`, so an
  inline SVG using the same pattern inherits colour for free.

**Diagrams** live in `theme/components/diagrams/` as **inline SVG inside components**, never as files in
`docs/public/`: an SVG loaded through `<img src>` is an isolated document and cannot read the page's
`var(--vp-c-*)` tokens, so a file would need one hand-maintained copy per colour scheme. Rules:

- `viewBox` only, no fixed `width`/`height`; `role="img"` with `<title>` and `<desc>`; **and a full prose
  equivalent inside the component itself** — these carry safety information, so it must not depend on
  whoever writes the page remembering.
- Text stays real `<text>`, never outlined paths — selectable, searchable, translatable when Italian
  arrives. No `<foreignObject>`, no `<image>`.
- ⚠️ Adjacent `<tspan>` line breaks are visual only: SVG concatenates their content, so every line but
  the last needs a **trailing space** or a screen reader reads "Mazda'sown".
- `.diagram` is a horizontal scroll container with a 600 px floor (`theme/style.css`) — below that the
  labels stop being readable, and on a phone the prose equivalent is the reading path.
- Anything derivable from `data/` **is** derived, geometry included: three of the eight are generated
  from `firmware.ts` so the picture cannot drift, and their canvases grow with the data rather than the
  data having to fit a hardcoded `viewBox`.

**Dark mode** is a `.dark` class on `<html>`. Best practice: define no `.dark` rule at all and only
consume tokens. Inside a `scoped` block, `.dark .thing` will **not** match (the scope attribute lands on
`.dark` too) — use `:global(.dark) .thing`.

**SSR — the rule that otherwise causes hydration bugs.** VitePress server-renders every page at build
time. Anything touching `localStorage`, `window` or `document` must be inside `<ClientOnly>` or
`onMounted`, and a component that reads the reader profile must render its **neutral, show-everything**
state on the server. That is the same requirement as the progressive-enhancement rule below.

**Theme entry point** is `docs/.vitepress/theme/index.ts` (`extends: DefaultTheme`). Defining a `Layout`
there *replaces* the default one — to use a layout slot, wrap it:
`h(DefaultTheme.Layout, null, { "doc-before": () => h(Thing) })`. Slots available: `layout-{top,bottom}`,
`nav-bar-{title,content}-{before,after}`, `nav-screen-content-{before,after}`,
`sidebar-nav-{before,after}`, `page-{top,bottom}`, `not-found`,
`home-hero-{before,info-before,info,info-after,actions-after,image,after}`,
`home-features-{before,after}`, `doc-{footer-before,before,after,top,bottom}`,
`aside-{top,bottom,outline-before,outline-after,ads-before,ads-after}`.
⚠️ Using `layout-top` or `doc-top` requires setting `--vp-layout-top-height` / `--vp-doc-top-height`
yourself.

## Writing pages

Established by `/security/` and `/security/link-safety`, the first two real pages — follow them rather
than re-deciding.

- **Citations are inline**: `<SourceCite ids="B-04,C2-25" />` at the end of the sentence it supports,
  resolving through `sourceById()`. An id that resolves to nothing renders visibly marked. Where a claim
  comes from a file the project holds rather than from a source, the page says that instead of citing.
- **Numbers that live in the data are interpolated from it** — `{{ UNSCANNABLE.length }}`, never typed.
  A `<script lang="ts" setup>` block in the `.md` imports what the page needs; `@theme/*` resolves for
  components, and data is a relative path (`../.vitepress/data/files`).
- **Market-dependent facts are stated for every market at once**, never gated behind a selector.
- **Where the sources do not support a recommendation, say so** rather than implying one by omission.
  The ID7-vs-mp3 comparison is the model: both costs stated, no winner declared.
- **Never render a link to a hostile host.** `links.ts` exports `isHostile()`; `LinkStatus` refuses an
  `href` for anything on a domain with a `hijacked` entry, whatever that page's own status says.
- **Markdown containers are only `::: info | tip | warning | danger | details`.** `::: caution` (and
  `note`/`important`) is *not* a container in VitePress 1.6 — it renders as literal text, with no build
  error. Those modifiers exist only as raw `custom-block` HTML or as `> [!CAUTION]` GitHub alerts.
- **The last step before calling a page done is reading it.** Render the built HTML to plain text and
  read it end to end — three presentation bugs on the first two pages were invisible in the source and
  obvious in the output.

**Progressive enhancement is a hard rule.** This is safety-critical documentation: with JavaScript
disabled, every page must still show every route and every market. Components filter, highlight and
reorder — they never gate. No content may exist only inside a component.

## Conventions

- Language of all docs: English. Commit messages: English.
- **Commits: plain `git commit`.** Never pass `-c user.name=…`, `-c user.email=…`, `--author`, or set
  `GIT_AUTHOR_*`/`GIT_COMMITTER_*`. Identity is routed by directory through `includeIf` in
  `~/.gitconfig` (this repo resolves to `~/byloth/.gitconfig`), and `commit.gpgsign = true` means commits
  are **already GPG-signed** — do not add signing flags either. Note that `git config --local` and
  `--global` report nothing for `user.name` because it comes from the included file; use
  `git config --show-origin --get user.name` before concluding it is unset.
- Every factual claim in research docs cites its source using the single repo-wide id scheme
  `[A-nn]` `[B-nn]` `[C1-nn]` `[C2-nn]` `[D-nn]` `[E-nn]` `[F-nn]`, registered in `research/SOURCES.md`
  (256 sources, with an alias column for URLs several themes found independently; ids may carry a letter
  suffix — `F-54a`/`F-54b` — where one raw id bundled several pages). Per-post detail lives
  in the matching `research/raw/<X>-*.md`.
- Every file in `downloads/` is listed in `research/INVENTORY.md` and hashed in
  `downloads/CHECKSUMS.sha256` (`sha256sum <file> >> downloads/CHECKSUMS.sha256`).
- "Verified" in this repo means: SHA256 matches ≥2 independent community-reported hashes **or** the
  file was obtained from its original author, **and** a VirusTotal hash lookup is clean. Anything
  less is "collected" / "unverified".
- Mark unverified or contradictory statements explicitly (`⚠️ unverified`, `❓ contradictory`).

## Key findings from the research phase (2026-08-23)

Read `research/` before doing anything; the headlines:

- **Mazda's own dealer CDN is still open for NA files**: `https://s3.amazonaws.com/tsd.mazdausa.com/
  MAZDA_CONNECT/<file>` (direct object GET; listing denied; **EU/ADR return 403**). Four downloaded NA
  files matched the community-published MD5s exactly → genuine, unmodified, free. EU/ADR had to come
  from elsewhere (community re-hosts) — since acquired and hash-checked.
- **The target version is 70.00.100A**, not the newest. It is the last build where the Fiat rebrand +
  nav-restore tool installs unmodified. 70.00.335/352/367 and 74.x progressively close the door.
- **Fiat never released a v70+ firmware** — the whole procedure is "flash Mazda firmware, then rebrand".
  There is no path back to stock Fiat.
- **The single tool that matters is Ameridan's `MazdaToFiatV70AIO.zip`** (branding + boot animations +
  CarPlay icon + factory-nav restore + BT name). Upstream MZD-AIO contains none of that and has had no
  release since 2020.
- **The 2025 "mp3 method" changed the rules** — tweaks without ID7 or serial on 70.00.100 and 74.00.324.
  Most guides online still predate it.
- All 12 of Ameridan's MediaFire packages and 68wooley's PDF guide are **still alive and now held locally**;
  most other historic mirrors (HiDrive, MEGA, 1fichier, mazdatweaks.com) are dead — `mazdatweaks.com` is
  now hijacked/spam.

## Status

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
- **Next:** [`TODOs/13-review.md`](TODOs/13-review.md), the remediation plan of the December 2026 review. Its milestones set the
  order of everything left, including `10` (`brick`), `11` and `12`.
- **Not decided:** where/whether to publish the binaries (proprietary — takedown risk killed every past mirror).
- **Deferred to a separate task, after the site is complete:** anything specific to the maintainer's own
  car (reading its version string, choosing its route, an actual attempt).
  Whatever *is* recorded about it goes in `research/MAINTAINER-CAR.md` (started 2026-08-28: the "P3" clone hub
  bought; vendor claims wired + wireless, no firmware version stated).
