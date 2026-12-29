# 13f — Review: the repository, its documents and the older plan

The licence, the archive, the project's own documents, the way of working, and the corrections that the older
plan files need. Milestones are in [13-review.md](13-review.md).

---

- [x] **#1** Complete the plan for `/recovery/brick` (R2 · S)
  - The core of the plan in `10` is right: `0x00` at `0x010000`, the chip types, 3.3 V, a backup first. It lacks the checks that decided success or failure in the threads. Add them to `10` as tasks:

    | Add | Source |
    | --- | --- |
    | Read the byte first. `FF` is normal; if it is already `00`, writing it changes nothing | `F-38b`, `F-62` |
    | Prove the backup: read twice, compare, check it is not blank. One owner lost their only copy this way | `F-19` p. 4 |
    | 3.3 V on the **data** lines too, measured. Many CH341A boards put 5 V on them whatever the jumper says | `F-19` p. 7 |
    | Erase, blank check, write, verify. On "write timeout" re-seat the clip; a Raspberry Pi has worked where the CH341A did not | `F-19` p. 6, 8, 11 |
    | The stick carries only the reinstall that matches the failsafe | `F-19` p. 7 |
    | The reinstall that follows is a full flash: pedal, charger, no switching off | `F-38b`, `F-49` |
    | Not for units delivered with 74.x; one report puts the limit at 70.00.335 from the factory ⚠️ | `F-19` p. 7, 8 |
    | Shared `.bin` images are unverified and overwrite the unit's own settings | `F-19` p. 7 |
    | It does not always work: three owners | `F-03`, `F-19`, `F-34` |
    | A 124 owner's own 18 steps, including that the lower console can stay in place. It also cured a boot loop | `F-03` |
    | The offset is `0x010000` = 65536. One 124 post types it one zero short | `F-03` |
    | The person who found the byte begins with "Do not attempt this" | `F-38b` |
    | A replacement unit must already be on 70.00.021 or later if the new hub is fitted | `F-23` |

  - [x] Put the warning and the "delivered with 74.x" exclusion **before** the steps.
  - [x] Read thread 242133 on mazda3revolution ("Stuck in an installation loop from V.59 to V.70"), linked from `F-19` p. 4 and not in the archive. It is the most likely place for a real way out of the loop in `13a #2`.

- [x] **#2** One licence, stated once (R5 · S) — needs Q2
  - The footer (`config.mts:146`) says CC BY-SA 4.0 and MIT. `LICENSE`, `package.json` and `README.md` say Apache-2.0.
  - [x] Apply the author's choice in the four places. If prose and code differ, add the second licence text and say in `README.md` what each covers.
  - **Done when:** a test compares the footer with `package.json`.

- [x] **#3** Decide what the public archive may hold (R5 · M) — needs Q3
  - `research/archive/` is 567 tracked files, 183 MB: Mazda workshop-manual sections, installation sheets and bulletins, 68wooley's two PDF guides, and hundreds of forum pages. `downloads/` is ignored by git precisely because redistributing Mazda's files invites a takedown. The bulletins from the US safety agency (NHTSA) are public documents.
  - 319 captured pages contain scripts from other sites. The capture of `mazdatweaks.com` made after the hijacking loads five from the hijackers' own domain as soon as it is opened. The published site is not affected.
  - [x] **Now, whatever is decided:** `research/archive/README.md`, "do not open these pages in a browser", and remove the `<script>` tags from the captures.
  - [x] *Proposal:* move the archive to a private repository. Keep a public manifest here: original address, Wayback address, date, SHA-256. Citations do not depend on it.
  - [ ] ~~If it stays public instead~~ — it does not. Run a secret scanner over it first: captured pages can hold e-mail addresses and session tokens.
  - [x] Removing files leaves them in the history. Unpublishing them needs a history rewrite and a forced push, which changes every commit id. Decide it separately.
  - **Done when:** the decision and its reason are recorded, and `README.md` matches what the repository holds.

- [x] **#4** Correct the counts and statuses, then stop typing them (R5 · S)
  - The number of sources appears as 198, 200, 225, 231, 237, 256 and 260 across the repository. `sources.ts` has 225. `TODOs/README.md` gives three of these values, says 19 failures (21), 105 tests (118) and 21 pages (23 of 29), and lists the deploy target as undecided. The site has been live since August.
  - [x] Home page: replace the number in the frontmatter with wording that does not age, and interpolate it in the body. `README.md`: drop it or test it.
  - [x] `SOURCES.md`, `INVENTORY.md`, `CLAUDE.md`: explain once how 225 entries relate to the larger counts of ids and aliases.
  - [x] `TODOs/README.md`: rewrite "Current state" in a few lines per area, without counts that a command can print. The "500 tasks" total is hand-kept: the 17 older files hold 491 checkboxes. Drop it.
  - [x] `99`: close the relative-address bug, the GitHub Pages setting and the gallery (after `13e #1`).
  - [x] Reopen, or strike with a reason, what is ticked and absent. Timer sound, wizard links and copyable summary, drag and drop in the hash check, region and status filters in `HashTable`, trust filter in `SourceTable`, `GlossaryTip` link, visible focus: all in `03`. "Whole matrix, every column": in `06`.
  - **Done when:** the index answers "where were we?" correctly to someone who reads only that file.

- [x] **#5** Adopt the missing half of the working method (R5 · M) — needs Q7
  - The project has a roadmap and no journal. The journal exists all the same, inside `CLAUDE.md`: its dated *Status* section is about 2,060 of 4,575 words, read at the start of every session.
  - [x] Create `NOTES/00-project.md` and move the dated entries there as they are. In `CLAUDE.md`, *Status* becomes one line pointing to `TODOs/README.md`. Keep the research headlines, which are durable.
  - [x] Name the method in `CLAUDE.md`, with its working rules in a few lines.
  - [x] Number tasks from `13` onwards. Do not renumber `00` to `12`: nothing refers to their tasks.
  - [x] Record the decisions Q1 to Q8 in `NOTES/` as they are taken, with the reason.
  - **Not proposed:** a `docs/vision.md` or design documents for what is already built. `CLAUDE.md` covers it, and `docs/` is the published site.
  - **Done when:** `CLAUDE.md` has no dated entry and is about half as long.

- [x] **#6** Give the ID7 successor a proper place, and settle its design first (R5 · S) — needs Q8
  - `TODO.md` is a 419-line design that no other document mentions, with a name that clashes with `TODOs/`.
  - [x] Move it to `design/id7-successor.md`, link it from `99`, and add the six points below as `[Open]`. Leave the rest of its text alone until the work starts.
  - [x] The design is sound: no network listener by default, writes confined to one partition, checks after each write, a full uninstaller. Settle these six points before any code:
    1. **The stick's serial number is not authentication.** Anyone can write any serial on a stick. State that it is a convenience. If an owner check is wanted, it needs a secret.
    2. **A list of hashes proves integrity, not origin.** Whoever can edit the list can add a hash. Prefer a signed manifest if the unit has the tools.
    3. **Define "intact"** in "run the agent only if present and intact". On a unit without verified boot, the hook is not a trust boundary.
    4. **The boot hook is the only edit that can kill the unit.** Specify atomic write, read-back and recovery, and test a power cut during that write.
    5. **Remote access brings back ID7's worst fault.** Make it a separate, later deliverable, not part of the first version.
    6. **Say where the release-signing key lives**, and how a user gets the public one.

- [x] **#7** Bring the remaining plan files up to date (R4 · S)
  - [x] `11`: "198 entries" and `glossary.data.ts` are out of date. Remove the `adb` question once `13c #4` closes it, and mark the keyboard question ⚠️ as in `13c #2`. Add the row anchors from `13e #6`.
  - [x] `11`: write `/reference/sources` and `/reference/inventory` first. Every citation already points at the first, and two pages at the second.
  - [x] `12`: the commands say `npm`; the project uses `bun`. `custom.css` is `style.css`. Add the checks this review introduces: 375 px tables, print, focus, contrast, the navigation widths.
  - [x] `12`: test on one real iPhone and one real Android phone. No tool here can replace it.
  - [x] `12`: only the `<script>` check misses `diagrams/`; the `<style>` one is recursive.
  - [x] `99`: the one-page checklist and the offline copy move to `13d #13` and `13e #11`. `links.data.ts` is `links.ts`.

- [x] **#8** Say what the archive could not settle (R5 · S)
  - Questions that need a person, a manual or a car. Add to `OPEN-QUESTIONS.md` those it lacks:
    - whether an automatic's selector leaves P with the battery disconnected;
    - whether **DISPLAY TOGGLE** is visible on every build during the mp3 method;
    - whether staying powered and retrying rescues a reinstall that will not start. If an owner ever reports it, `13a #1` changes from reasoning to evidence.
