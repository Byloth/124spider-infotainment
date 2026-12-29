# 12 · Verification

The acceptance checklist, to go through before each edition. The boxes say what was last checked on **2026-12-29**.

## By the gate, on every commit

Lint, typecheck (pages included), tests, `verify:data`, and the build with every internal link and anchor. See
[`design/delivery.md`](../design/delivery.md). `bun run check:links` is run by hand, before an edition.

- [x] The gate passes, and the hook stops a commit when it does not.
- [x] Every `.vue` file, diagrams included, opens with `<script lang="ts" setup>` and has a `<style lang="scss" scoped>`.
- [x] No colour is written out in a component.

## In a browser

- [x] **Without JavaScript**, every page holds the same text. Only the wizard and the copy buttons are missing.
- [x] **Both themes**: every text has enough contrast (4.5 : 1, or 3 : 1 when large), on every page.
- [x] **375, 768 and 1440 px**: no page scrolls sideways, and no table sticks out.
- [x] **Between 768 and 1151 px** the navigation fits on one line.
- [x] **Keyboard only**: every stop on the pages with tools has a visible focus.
- [x] **Print**: the procedure prints whole, and each card for the car fits one sheet, A4 or Letter.
- [x] **The hash check** recognises the EU failsafe, completes on the 2.3 GB reinstall with visible progress, is calm about an
      unknown file, and sends nothing.
- [x] **The profile** set in the wizard marks the right route elsewhere, and "start again" forgets it.
- [x] **Search** finds symptoms, part numbers with and without dashes, files and versions.
- [x] **Without signal**, a page that cannot load says so, and going back works.
- [ ] **On one real iPhone and one real Android phone**: the timer after the phone has slept, the sound, the screen kept on,
      printing the card.
- [ ] Firefox, Safari and a screen reader.

## The content

- [x] Every citation resolves. Every file named on a page is in the inventory, or listed there as not held.
- [x] The "not tested on a car" box is on every page of the procedure and of recovery.
- [x] No page tailors its advice to one market or one starting version.
- [x] **Ten doubts, picked at random** (⚠️ or ❓ in `research/`), are still doubts on the pages. Checked by a reader who had not
      seen the work, who also followed the route of four different cars.
- [ ] **Somebody who has never seen the repository** goes from `/guide/` to a finished installation on paper, and reports where
      they had to guess.
