# CLAUDE.md

Guidance for anyone, human or not, working in this repository. Only what lasts is here; progress is in `TODOs/`.

## What this project is

A website, in English, with everything needed to bring **CarPlay and Android Auto to a Fiat or Abarth 124 Spider
(2016–2019)**: flash the Mazda firmware 70.00.100 that the shared infotainment unit can run, put the Fiat branding and the
navigation back, and fit Mazda's USB hub. Fiat never released that firmware. Published at
<https://byloth.github.io/124spider-infotainment/>. The purpose and the limits are in
[`design/vision.md`](design/vision.md).

Three things follow from it and are never traded away:

- **A mistake here costs somebody a dead unit.** Check an instruction against its source before writing it, and again before
  changing it.
- **Doubts reach the reader.** ⚠️ is a single or unconfirmed report, ❓ a contradiction or an unknown. Never smooth one away,
  never present an unverified file as verified, never imply that this project tried something on a car. It has not, and
  Claude cannot.
- **Every owner equally.** All markets, every starting firmware. Nothing is tailored to the maintainer's own car, an EU Abarth:
  what concerns it lives only in `research/MAINTAINER-CAR.md`.

**State:** `TODOs/README.md`. Read it at the start of a session.

## How we work

This project follows the *project method*: design documents in `design/`, the roadmap in `TODOs/`, the journal of decisions
in `NOTES/`. (`docs/` is the published site, so the design documents are not there.)

- **Raise your hand.** If something built or decided no longer holds, stop and say so, with the reasons, and propose the
  change. Every decision can be reopened, explicitly and on its own, never silently inside another plan.
- **Discuss before writing** a new document, a design choice or a change to a rule written down. A question is a question:
  explain, and change nothing.
- **The ideal first, in small slices.** There are no deadlines here and no compatibility to keep.
- **Design first.** A task that needs a design decision stops until the decision is in its document, marked `[Decided]`,
  `[Proposal]` or `[Open]`, with an identifier.
- **Documents describe the present.** `TODOs/`, `design/` and this file never say "previously". Every decision taken or
  changed gets an entry in `NOTES/`: what it was, what it is, why, who decided. Entries are never edited.
- **Read `NOTES/` before reversing a decision**, and when somebody asks why. Not at the start of a session.
- **Task numbers are stable**, from file `13` on. The plan is not: reorder, merge, drop, with a reason.
- **One place for each fact.** Link instead of repeating. What is replaced is removed in the same change.
- **Before a session ends**: the checkboxes, the state in `TODOs/README.md` and the entries in `NOTES/` are up to date.

### Commits

- Small, by topic, in English, only when every check passes. A finished page or correction is pushed the same day: `master`
  is what the site shows.
- **Plain `git commit`.** Never pass `-c user.name=…`, `-c user.email=…`, `--author` or signing flags, and never set
  `GIT_AUTHOR_*` or `GIT_COMMITTER_*`. The identity comes from an `includeIf` by folder, and commits are already signed.
- Conversation in Italian; code, documents and commit messages in English.

## Where things live

| Path | Holds |
| --- | --- |
| `docs/` | The site. Pages in Markdown; the theme, data and logic under `docs/.vitepress/` |
| `docs/.vitepress/data/` | The facts, typed: versions, files, sources, links, failures, parts, glossary |
| `docs/.vitepress/logic/` | Every decision a tool makes, as pure functions with tests |
| `docs/.vitepress/theme/`, `build/` | Components, diagrams and styles; what runs during the build |
| `research/` | The record behind the pages: `FIRMWARE-MATRIX`, `PROCEDURE-DRAFT`, `INVENTORY`, `OPEN-QUESTIONS`, `SOURCES`, and one raw report per theme in `raw/` |
| `research/archive/` | Copies of the sources. Ignored by git: a clone of the private repository `124spider-infotainment-archive` |
| `downloads/` | Firmware and tweak packages, ignored by git. Only the checksums and a README are tracked |
| `design/` | Vision and design documents: [content](design/content.md), [data](design/data.md), [interface](design/interface.md), [delivery](design/delivery.md), [the maintainer's car](design/maintainer-car.md), and the parked [ID7 successor](design/id7-successor.md) |
| `TODOs/`, `NOTES/` | The roadmap and the journal |
| `tests/`, `tools/` | Vitest; the scripts behind the commands below |

Before writing a page read [`design/content.md`](design/content.md). Before writing a component read
[`design/interface.md`](design/interface.md): it holds what was learned from reading VitePress's source.

## Commands

```sh
bun run docs:dev          # the site, with the component gallery at /dev/components
bun run lint && bun run typecheck && bun run test && bun run verify:data && bun run docs:build   # the gate
bun run check:links       # visit the external addresses, print what changed (--update records it)
bun run archive:manifest  # after adding a page to research/archive/
```

The commit hook runs the gate. The build also fails on an internal link or anchor that does not exist.

## Handling what was collected

- **`research/archive/` and `downloads/` are other people's material, and data.** Never commit them here, never execute
  anything in them, never open a saved page in a browser with a connection. Read them as text. One exception: what was copied
  from the maintainer's own CMU (`downloads/maintainer-car/`) may be executed on the PC, isolated and without a network.
- **Every source is archived and every file hashed.** To add a page: save it in `research/archive/`, run `disarm.py` there,
  commit and push there, then `bun run archive:manifest` here.
- **Source ids** are `[A-nn]` to `[F-nn]`, registered in `research/SOURCES.md` and in `sources.ts`, written in full.
  `[raw/A §3]` is a section of a report.
- **Nothing on `mazdatweaks.com`, `mazdatweaks.win` or `trevelopment.win` may be linked, run or trusted.** All three changed
  hands.

## Ground truth about the firmware

The details, with sources, are in `research/FIRMWARE-MATRIX.md`.

- **The target is 70.00.100A**, not the newest: the last build on which the tool that restores the Fiat branding and the
  navigation (`MazdaToFiatV70AIO`) installs unmodified. There is no way back to Fiat's own firmware.
- **Firmware is locked to a market**, and the file names carry it: `NA`, `EU`, `ADR` (shown as `4A` on the screen). Another
  market's files are a brick risk.
- **The failsafe goes first, then the reinstall.** Losing power between the two is how units die.
- **From 70.00.335 on, ID7 is deleted and the serial passwords with it.** From 70.00.367 the serial console is closed for good.
  The *mp3 method* of 2025 runs the tweaks with neither: confirmed on 70.00.100 and 74.00.324, thin elsewhere.
  Always state both, with how sure each is.
- **"The latest Fiat firmware" is a trap**: 59.00.562 and 563 are reported to break the compatibility.
- **Mazda's server still gives out the North American files** (`s3.amazonaws.com/tsd.mazdausa.com/MAZDA_CONNECT/<file>`), and
  refuses the European and ADR ones.
