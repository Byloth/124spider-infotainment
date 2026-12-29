# Data and evidence

> **Status:** v0.1, 2026-12-29, written from what exists; to be reviewed by the author.
> **Scope:** the facts behind the pages: where they live, how they are checked, and what may be called verified.
> **Depends on:** [vision](vision.md).

Every statement carries one of three markers: **[Decided]**, agreed with the author and open to be reopened explicitly;
**[Proposal]**, put forward by this document; **[Open]**, a known question without an answer, listed again at the end.

## 1. Three layers

| Layer | Holds | Where |
| --- | --- | --- |
| Raw reports | What each post said, theme by theme | `research/raw/` |
| Research documents | The versions, files, procedure and doubts put together | `research/*.md` |
| Data modules | The facts a page or a tool needs, typed | `docs/.vitepress/data/` |

**[Decided]** **Prose and reasoning stay in `research/`; facts that a page shows live in a data module** (DAT-1). A changed hash
or a dead link is then one edit that every page follows.

**[Decided]** **The modules are plain TypeScript, checked as text by `tools/verify-data.mjs`** (DAT-2). They must not be called
`*.data.ts`: VitePress would take them for loaders.

| Module | One entry is |
| --- | --- |
| `firmware.ts` | a version, with what it supports and closes; also the downgrade paths |
| `files.ts` | a file held here, with its hashes and the evidence for them |
| `sources.ts` | a page, post or document that is cited |
| `links.ts` | an address old guides send people to, with what is there now |
| `failures.ts` | a symptom, its causes and what fixed it |
| `parts.ts` | a part number, per market |
| `glossary.ts` | a term |

## 2. Sources

**[Decided]** **One id scheme for the whole repository** (DAT-3): `A` 124spider.org, `B` Ameridan's blog, `C1` and `C2` tools and
compatibility, `D` firmware and Mazda's documents, `E` hardware, `F` failures. An id is never reused. A letter at the end,
`F-54a`, marks one page of an id that bundled several.

**[Decided]** **One entry per page** (DAT-4). When several reports found the same page, the other ids are aliases of the first and
lead to it.

**[Decided]** **An id is written in full and taken as written** (DAT-5). `[raw/A §3]` is a section of a report.

**[Decided]** **Trust runs from A to D** (DAT-6): official or checked against a hash; experienced and confirmed by others; a single
report or a shop's claim; advertising. Two posts that copy each other are one source.

**[Decided]** **Every source is archived** (DAT-7), in a private repository cloned at `research/archive/`, because the pages belong
to other people. `research/ARCHIVE-MANIFEST.tsv` is public and lists address and SHA-256. The copies are data: never
execute them, never open them in a browser with a connection.

## 3. Files

**[Decided]** **The status of a file is computed from its evidence** (DAT-8), in `statusOf()`. *Verified* means: from its author or
from Mazda, or confirmed by two independent published hashes, **and** clean in a malware scan. Files over the size limit
of every scanner can be *genuine*, not *verified*.

**[Decided]** **Published MD5s are recorded once, with who published them** (DAT-9), in `downloads/MD5SUMS.community`. The held
copies and the pages are compared with that file.

**[Decided]** **No status promises that a unit will accept a file** (DAT-10). One owner lost a unit with files whose hashes match.

## 4. What the gate checks

| Check | Where |
| --- | --- |
| Hashes in `files.ts` equal `CHECKSUMS.sha256`, both ways; MD5s are published ones | `verify:data` |
| Every id cited in `research/` and on a page is registered | `verify:data`, `tests/pages.test.ts` |
| The firmware table has the rows of the research document | `verify:data` |
| No source is called alive on a host known to be gone or taken over | `tests/data-invariants.test.ts` |
| Every threshold, route and piece of advice for every known build | `tests/route.test.ts`, `tests/advice.test.ts` |

By hand: `verify:data --files` hashes `downloads/` again, `check:links` visits the addresses, `archive:check` compares the
archive with its manifest, `tools/vt-check.sh` asks VirusTotal.

**[Proposal]** Run `check:links` before each edition, and read the titles: a taken-over domain answers 200. (DAT-11)

## 5. Open questions

- **DAT-Q1** The EU and ADR hashes each come from one publisher. A second, independent one would make those files *verified*
  or show a problem.

## 6. Decisions

| Id | Decision | Section |
| --- | --- | --- |
| DAT-1 | Reasoning in `research/`, shown facts in data modules | §1 |
| DAT-2 | Plain TypeScript modules, checked as text | §1 |
| DAT-3 | One id scheme, never reused | §2 |
| DAT-4 | One entry per page, other ids as aliases | §2 |
| DAT-5 | Ids in full, taken as written | §2 |
| DAT-6 | Trust from A to D | §2 |
| DAT-7 | A private archive with a public manifest | §2 |
| DAT-8 | The status of a file is computed | §3 |
| DAT-9 | Published MD5s recorded once, with their origin | §3 |
| DAT-10 | No status promises acceptance | §3 |
