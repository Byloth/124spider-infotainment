# 13 — Review and remediation

What a full review of the project found, and the plan to put it right. It covers the pages, the data, the
components, the visual design, security, the build, the published site, the documents and the roadmap itself,
at commit `4437b6e`. This file is the overview; the tasks are in `13a` to `13f`.

| File | Area | Tasks |
| --- | --- | ---: |
| [13a](13a-review-safety.md) | Instructions that can cost an owner their unit | 15 |
| [13b](13b-review-tools.md) | The interactive tools: timer, wizard, decoder, hash check | 13 |
| [13c](13c-review-content.md) | Facts, citations and missing explanations on the written pages | 14 |
| [13d](13d-review-interface.md) | Layout, phone, print, diagrams, accessibility, motion | 14 |
| [13e](13e-review-delivery.md) | Checks, search, sharing, dependencies, performance, offline | 13 |
| [13f](13f-review-repository.md) | Licence, archive, documents, working method, the older plan files | 8 |

## How to read it

- **Task numbers** (`#n`) are stable: never renumbered, never reused. `13b #3` always means the same task.
- **(R1 · S)** after a title gives the milestone and the size: **S** under 30 changed lines, **M** one diff that
  can be reviewed in one go, **L** several diffs.
- Ids in square brackets, such as `[F-19]`, are sources in `research/SOURCES.md`.
- Line numbers are those of commit `4437b6e`: `git show 4437b6e:<path>` shows the text they refer to.
- Bare file names: pages are under `docs/`, `.vue` files under `docs/.vitepress/theme/components/`, `.ts` files under
  `docs/.vitepress/data/` or `logic/`, and `raw/F` is `research/raw/F-….md`.
- A task without a *Done when* is finished when every box in it is ticked.
- `Q1` to `Q13` are decisions that belong to the author. They are listed below with their answers.

## Verdict

The foundation is good, and the project is worth finishing as designed. The research is real, the hashes are
right, the no-JavaScript rule holds on every page, and the code is small and clear. Lint, typecheck, 118 tests,
the build and `verify:data` all pass.

The problems are concentrated in four places:

1. **The failure instructions.** The flash page tells an owner whose reinstall will not start "do not switch
   off", then sends them to a recovery whose first step is switching off. This is the one critical finding, and
   it is on the live site. Two reviewers found it independently. → `13a #1`
2. **The interactive tools contradict the pages.** The wizard offers the same two files on every route,
   including cars that must not or cannot flash them. The decoder says nothing for the version string printed on
   its own page. The pedal timer shows the wrong time after the phone sleeps. → `13b`
3. **The site was checked as a desktop document.** On a phone, the column with the answer is off-screen in most
   tables. → `13d`
4. **Nothing guards what the project promises.** Hashes and citations are checked by hand only, five mutations of the
   route table pass every test, and the published site is behind the repository. → `13b #10`, `13e #2`

## What holds, and must survive the fixes

- **The research and its citations.** 42 ids were sampled with no mismatch in the registry. The wrong citations
  found are on specific sentences (`13c #1`), not in the register.
- **All 28 SHA-256 values** in `files.ts` match `CHECKSUMS.sha256`. The 21 files under 120 MB were hashed again and match.
- **Refusing to guess.** `parseVersion` rejects an unknown market, `versionOrdinal` returns `NaN`, an unknown ID7
  state counts as absent. The fixes add a message; they do not add a guess.
- **Full content without JavaScript**, no hydration warnings, no console errors on 30 pages.
- **Mazda's procedure.** Every bracketed step number, dialog text, shell command and script line number that was
  checked matches its source.
- **Confidence markers**, and no winner declared where the sources do not support one.
- **The deployed site makes no third-party request**, and nothing on the hijacked domain is clickable.
- **Quiet motion.** Three transitions, no keyframes, reduced motion respected. Add no animation.
- **Decisions in `logic/` with their own tests**, as `bands.ts` does. Most fixes in `13b` extend this pattern.

## Milestones

R1 waits for one thing: the pedal timer on two real phones (`13b #1`).

| Milestone | Goal that can be checked | Status |
| --- | --- | :---: |
| **R1** | **Nothing sends an owner the wrong way.** No page or tool tells an owner to do something its own sources say ended in a dead unit, and the result is online. | `[~]` |
| **R2** | **The tools agree with the pages, and a way out exists.** Wizard, decoder and pages give one answer for every build in the matrix; `/recovery/brick` is written; the gates check hashes and citations. | `[x]` |
| **R3** | **Usable in the car.** Every procedure and recovery table can be read at 375 px, the procedure prints, every citation lands on its source, and the written pages have no known factual error. | `[x]` |
| **R4** | **The site is complete.** `/reference/` is written, search finds symptoms and part numbers, and the checklist in `12` passes. | `[x]` |
| **R5** | **The repository says what is true.** One licence, one set of numbers, a journal. Independent of the others; can be done at any point. | `[x]` |

### R1 — Nothing sends an owner the wrong way

1. `13a #1`: the two states of a failed flash. **Then publish** (Q1)
2. `13a #2`–`#4`: the file order, the stop before the failsafe, the flash diagram; the DISPLAY TOGGLE warning from `13a #5`
3. `13b #1`: the pedal timer. **Then publish**, and test it on a phone
4. The rest of `13a #5`, then `#6`–`#14`: triage, warnings, files and routes
5. `13e #1`: take the component gallery off the public site
6. `13a #15`: read the result, then publish

### R2 — The tools agree with the pages, and a way out exists

1. `13e #2`, first two items: the hash check and the citation test, which protect everything after them
2. `13f #1`: complete the plan for the brick page; `13d #7`, first item: correct the flash-chip diagram it will use
3. `10`: write `/recovery/brick`
4. `13c #2`, `#3`: the keyboard question and the 70.00.335 report, which decide whether an owner opens the dash
5. `13b #2`–`#13`: the lookup, the advice, the wizard, the filters, the hash check and their tests
6. `13c #1`: the citations on the verification page; then the rest of `13e #2`, and `#3`–`#5`: CI, dependencies, link rules

### R3 — Usable in the car

1. `13d #1`–`#5`: navigation, phone tables, hash table, colour, contrast
2. `13c #4`–`#14`: the ID7 explanation and the rest of the corrections
3. `13d #6`, the rest of `#7`, `#8`–`#12`, `#14`: focus, the other diagrams, print, the order of step 2, deep links, small faults
4. `13e #10`: what an offline reader sees
5. `/reference/sources` from `11`, with `13e #6`: every citation already points there

### R4 — The site is complete

1. `13f #7`: bring the plans in `11`, `12` and `99` up to date
2. `11`: the rest of the reference section, together with `13e #7` (search)
3. `13e #8`, `#9`, `#12`, `#13`: sharing, page weight, link check, editions
4. `13d #13`: the card for the car; then decide on `13e #11`, the offline copy
5. `12`: the full verification

### R5 — The repository says what is true

`13f #2`–`#6` and `#8`.

## Decisions

The author answered on 2026-12-29. Each answer is in force; the proposal it answers is kept beside it.

- **Q1 — When to publish.** `master` is two commits ahead of the live site, so `/recovery/` still says "Not
  written yet" online. *Proposal:* do `13a #1` first, because the unpublished text repeats the fault, then
  push at once and push the rest of R1 as it is finished.
  **Answer:** the critical fix goes online at once, then every milestone is pushed when it is finished.
- **Q2 — Licence.** The footer says content CC BY-SA 4.0 and code MIT; `LICENSE`, `package.json` and `README.md`
  say Apache-2.0. *Proposal:* prose under CC BY-SA 4.0, code under Apache-2.0, both stated everywhere. → `13f #2`
  **Answer:** as proposed.
- **Q3 — The public archive.** `research/archive/` publishes 567 files (183 MB) of other people's material, Mazda's
  workshop manual and installation sheets included. *Proposal:* move it to a private repository and keep a
  public manifest. Rewriting the history is a separate choice, explained in the task. → `13f #3`
  **Answer:** as proposed, **and** the history is rewritten so that the files leave the public repository altogether.
- **Q4 — Japan.** The site says the 124 was never sold there, which is false, and lists Japan as covered, which it
  is not. *Proposal:* say plainly that no source documents this upgrade for a Japanese car. → `13a #11`
  **Answer:** as proposed. Japanese rows stay in the firmware tables, as information.
- **Q5 — What "verified" means in the file table.** No file carries the status today, although 18 meet the
  written definition. *Proposal:* derive it from provenance, hash reports and scan. The EU and ADR failsafes stay
  one step below, because their hash reports may share one origin. → `13c #5`
  **Answer:** as proposed.
- **Q6 — The colour of good news.** Tip boxes share the brand red, so a verified file appears in a red box.
  *Proposal:* use the theme's green for tips and keep red for links, buttons and danger. → `13d #4`
  **Answer:** green, as proposed.
- **Q7 — How much of the working method to adopt.** *Proposal:* the minimum: a `NOTES/` journal, the dated log moved
  out of `CLAUDE.md`, a home for design documents outside `docs/`. → `13f #5`, `#6`
  **Answer:** the full method: the proposal, plus a vision document and a design document for each part already built.
- **Q8 — The ID7 successor (`TODO.md`).** *Proposal:* keep the design, do not start it before the site is finished and
  the car task begins. Six points to settle first are in `13f #6`.
  **Answer:** as proposed.
- **Q9 — The "nothing here has been tested" box.** It is in full on eight pages, and repetition teaches readers to skip it. *Proposal:* full on the hub, step 1,
  step 2 and `/recovery/`; one line on steps 3 to 5 and `/recovery/downgrade`. → `13c #14`
  **Answer:** not adopted. The full box stays on all eight pages.
- **Q10 — How much to do.** **Answer:** everything: the 77 tasks and the pages still missing (`10`, `11`), then the verification in `12`.
- **Q11 — The offline copy.** **Answer:** decide after the printed pages and the card for the car exist. → `13e #11`
- **Q12 — The optional items.** **Answer:** all three: the faster SHA-256 (`13b #8`), the lighter citations (`13e #6`) and the content security
  policy (`13e #9`).
- **Q13 — GitHub, outside this code.** **Answer:** turn on Dependabot alerts here, and add the `robots.txt` with the sitemap to `byloth.github.io`.

## Considered and not recommended

- **Branch protection with required checks on `master`.** It would block the direct pushes this project works with.
  The deploy job already waits for the build job, so a red build is not published.
- **Caching or parallel jobs in CI.** The whole build job takes well under a minute.
- **External link checks in CI.** Many hosts refuse data-centre addresses, and the hijacked domain answers 200. A
  local script is better (`13e #12`).
- **VitePress 2.** Still alpha. Stay on 1.6.4 with the Vite override in `13e #4`, and migrate after its release.
- **A DOM test library now.** Moving decisions into `logic/` covers the known bugs without one. Reconsider when a
  bug appears that a pure test could not have caught.
- **Several versions of the documentation side by side.** Old instructions must not stay online.
- **New animations, a component split, a CSS linter.** None would fix anything found here.

## Limits of this review

- **Nothing was tried on a car or on a bench.** The advice in `13a #1` to stay powered and retry is reasoning from at least ten
  failures and from how the unit boots. One owner of another Mazda reports a retry that worked, without saying whether the unit
  stayed powered. No 124 owner reports one.
- The seven files over 120 MB were not hashed again.
- The proposed fixes were checked against the installed libraries, and several were tried as prototypes. The phone tables (`13d #2`), the print
  stylesheet (`13d #8`) and the dependency updates (`13e #4`) were not.
- The browser checks used headless Chromium. Phone sleep was simulated. iOS, Android, Firefox, Safari and screen
  readers were not tested.
- Sources `F-57` and `F-60` exist only as search snippets. External links were not fetched again.
