# 13d — Review: interface, print and accessibility

How the site looks and behaves when rendered: 30 pages at 1440, 768 and 375 px, light and dark, with and without
JavaScript, by keyboard and on paper. The design is calm and coherent and needs no redesign. What it lacks is a
check on a phone, which is where these pages are read. Milestones are in
[13-review.md](13-review.md).

Checks at a given width, of contrast and of printing need a headless browser. Run Playwright from outside the
project, so that it does not become a dependency. The sizes below were measured at 375×812.

---

- [x] **#1** Stop the navigation overflowing between 768 and 1135 px (R3 · S)
  - Seven menu items plus the search need up to 1136 px. Up to 959 px every page scrolls sideways. From 960 px "Reference" is cut and the menu with the dark-mode switch cannot be reached. A phone held sideways is in this range.
  - [x] Keep the hamburger up to 1151 px, in `theme/style.css`. Tested at seven widths:

    ```css
    @media (min-width: 768px) and (max-width: 1151px) {
        .VPNav .VPNavBar .VPNavBarMenu,
        .VPNav .VPNavBar .VPNavBarExtra { display: none; }
        .VPNav .VPNavBar .VPNavBarHamburger { display: flex; }
        .VPNav .VPNavScreen { display: block; }
    }
    ```

  - **Done when:** at 768, 844, 960, 1024 and 1152 px no page scrolls sideways and every item can be reached.

- [x] **#2** Make tables readable on a phone (R3 · M)
  - At 375 px the last column of most tables is off-screen, with nothing to show that the table scrolls. Hidden entirely: "How" on the downgrade page, "The catch" on the route table, every MD5. In the flash failure table "Do not switch off" is cut to "Do not switch".
  - [x] Below 640 px, turn each row of a table with three columns or more into a card: the header hidden visually, each cell preceded by its column name. A `markdown.config` rule in `config.mts` copies the header text to `data-label` on each cell; component tables set the attribute themselves.
  - [x] No content changes, and no JavaScript.
  - **Done when:** at 375 px, no table inside `.vp-doc` is wider than its container.

- [ ] **#3** Give wide tables room (R3 · M)
  - [ ] **`HashTable`** breaks every SHA-256 into 11 lines of about six characters, on desktop too, and is about 8,900 px tall. One block per file: name, market, version, size and status on one line, the full hash below. Put `HashVerifier` above it, and firmware first.
  - [ ] **`FirmwareMatrix`** cuts the Notes column at 1440 px. Put notes on a second, full-width row.
  - [ ] **`PartFinder`** gives most of its width to prices that cannot wrap and squeezes descriptions into two words per line. Let prices wrap, and give descriptions a full-width line.
  - [ ] **Step 4** mounts the whole parts catalogue in front of the instructions, about six phone screens. Replace it with the four-line market table from `/hardware/part-numbers` and a link.
  - [ ] **`LinkTable`** cuts the "Checked" column.
  - **Done when:** at 1440 px every table fits, and each hash is one line.

- [x] **#4** Stop showing good news in red (R3 · S) — needs Q6
  - `theme/style.css:59-62` ties `tip` to the brand colour. On this site red means danger, so a recognised file appears in a red box while an unknown one is amber, and the recommended build is the only red row in the matrix.
  - [x] Point the four `--vp-c-tip-*` tokens at the theme's green scale. Use them for the target row and the "your route" badge.
  - **Done when:** a recognised file and the recommended build look different from a danger box in both schemes, and the contrast has been measured.

- [x] **#5** Raise the contrast of citations and dates (R3 · S)
  - Citations use `--vp-c-text-3` at 12 px: 3.10:1 in light and 3.20:1 in dark on the page, 2.87:1 and 2.99:1 on grey rows, where 4.5:1 is the minimum. Inside a dimmed route block they fall to 2.15:1. The same colour is used for dates, some badges and diagram labels, including the flash-chip offsets.
  - [x] Use `--vp-c-text-2` wherever text-3 colours text, and record it in the styling contract: text-3 is for lines, not words.
  - [x] In warning boxes use `--vp-c-text-1` for citations: text-2 gives 4.34:1 there in dark mode. Choose a code theme whose comments pass (today 4.46:1 and 3.75:1).
  - [x] `RouteBranch`: mark other routes with a dashed border and the badge instead of opacity, which fades the warnings inside them.
  - [x] Give citations a taller touch target. Darken the cyan end of the home title in light mode (2.22:1).
  - **Done when:** no text on the site measures under 4.5:1.

- [x] **#6** Show keyboard focus on every control (R3 · S)
  - Radios, checkboxes and the file field show no focus at all. `03` marks this as done.
  - [x] `.vp-doc :is(input, select):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }`. Tested.
  - [x] `accent-color: var(--vp-c-brand-3)` on `.vp-doc`: ticked boxes are browser blue.
  - **Done when:** tabbing through the wizard, the checklists and the hash check, the focus is always visible.

- [x] **#7** Correct the diagrams (R2 for the first item, R3 for the rest · M)
  - [x] **`NorLayout`, before `/recovery/brick` mounts it.** The "write 0x00 here" arrow is fixed at `x=108`, on the edge between `bootstrap` and `boot-select`. Derive its position from the highlighted box, and put the offset in the label: "write 0x00 at 0x010000". Say that the normal value is `0xFF`: "setting that byte **back** to zero" is wrong. Test that the arrow falls inside the box.
    The label `jci-boot-diag` is also wider than its box: shorten it or widen the box.
  - [x] `RouteComparison`: the line that states the evidence for the mp3 method is wider than its card and the canvas, and its end is cut. Break it in two.
  - [x] `TrimOrder`: the vertical line is drawn over the step numbers and strikes them through. Draw it first, and widen the label margin.
  - [x] `DowngradeWalls`: shorten the note that touches its box.
  - [x] Redraw `FlashSequence` (after `13a #4`) and `RouteComparison` vertically, on a canvas of about 400 units. The 900-unit drawings give text of 7 to 9 px at every width. Exempt these two from the 600 px minimum in `style.css`, which
    would defeat the change, and use type of at least 14 units. Keep the prose under each diagram.
  - **Done when:** a script finds no label wider than its box, and no text under 11 px at 375 px in the two redrawn diagrams.

- [x] **#8** Make the pages print (R3 · S)
  - The flash page tells owners to have paper in the car, and there is no print style. The one-shot ID7 v2 command is cut half-way, warnings lose their box, table rows split across pages, and the 21 failure entries print closed, without their fixes.
  - [x] A `@media print` block in `theme/style.css`: hide navigation, timer, wizard, filters and buttons; give callouts a border; avoid breaks inside steps, rows, callouts and figures; wrap `pre`; print external addresses after links.
  - [x] Open every `<details>` on `beforeprint`, and close them afterwards.
  - **Done when:** the PDF of step 2 contains the whole command, and the PDF of `/recovery/` contains the fixes.

- [ ] **#9** Put the steps where the reader needs them (R3 · L)
  - On a phone, step 1 of the flash comes after 8.5 screens of explanation. The timer, the instruction to start it, the checklist and "If the flash fails" are far apart. Readers on two routes find out near the end that much of what they read does not apply.
  - [ ] Order for `flash.md`: which flash your route does, the pedal rule and timer, the steps, then why the order matters. Link "If the flash fails" beside steps 12 to 18.
  - [ ] Make the steps themselves tickable, instead of a second list below them.
  - [ ] While the timer runs, show it in a small fixed bar with its button.
  - [ ] Give the serial route its own numbered sequence, and the serial console its own page, linked from steps 2 and 3. Today its reader visits four pages and opens the dash twice.
  - Moving the section alone gives about 6.7 screens. The rest has to come from shortening "Before you start" and "Which flash your route does".
  - **Done when:** on a phone, step 1 is within five screens and the timer is reachable from every step.

- [x] **#10** Open the failure entry a link points to (R3 · S)
  - "→ catalogue entry" lands on a closed entry (without JavaScript, also under the fixed bar), or on nothing if a filter is active.
  - [x] In `SymptomTree`, on mount and on `hashchange`: clear the filter, open the entry, scroll to it. Add `scroll-margin-top`.
  - **Done when:** every link at the top of `/recovery/` shows an open entry.

- [x] **#11** Improve the checklists and the copy button (R3 · S)
  - [x] Remove the doubled bullet; 20 px boxes; ticked text in a readable colour.
  - [x] "Clear" wipes everything with one tap. Offer Undo.
  - [x] Ticks never expire, and the serial route repeats the flash with "Pedal pressed" already ticked. Store the date and offer to start again.
  - [x] Copying a hash fails silently, and screen readers hear "copied" on all 28 rows. Put the hash outside the button, selectable, and report success or failure in one live region.

- [x] **#12** Share the table and figure styles (R3 · S)
  - The same rules are copied into six tables and eight diagrams. Do it together with #2 and #3, not as a separate refactor.
  - [x] One `.data-table` class and the shared figure rules in `style.css`, beside the existing `.diagram`.

- [ ] **#13** A card for the car (R4 · M)
  - One printable page per route, from the same data: the files, the steps in short form, the pedal times to tick, the stop conditions, and states A and B from `13a #1`. Mazda's own procedure has a one-page version for the same reason.
  - [ ] Build it after #8 and `13b #3`. Replaces the "printable one-page checklist" in `99`.
  - **Done when:** someone who has not read the site follows the card and reports where they had to guess.

- [ ] **#14** Small faults (R3 · S)
  - [ ] `RouteBranch` changes opacity in one frame while its declared transition covers only colours. This disappears with #5; if opacity stays, add it to the transition. Reserve the wizard's height, which shifts the page as it appears.
  - [ ] The "dead" badge in `LinkStatus` stretches across the line, because `.badge.warning` also matches the block rule.
  - [ ] Backticks show literally in the HiDrive warning (`links.ts:82`). Extend the "no markdown in data" test to backticks and to `LINKS`, part contents, price notes and support notes.
  - [ ] Code blocks stick out of route cards on a phone, and the summaries for the car are cut: let them wrap.
  - [ ] The decoder's button breaks over two lines on a phone.
  - [ ] `RouteBranch` renders `<h4>` directly under `<h2>` on five pages. Use `<h3>`.
