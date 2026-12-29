# Interface

> **Status:** v0.1, 2026-12-29, written from what exists; to be reviewed by the author.
> **Scope:** the components, the look, and what happens without JavaScript, on a phone and on paper.
> **Depends on:** [vision](vision.md), [content](content.md), [data](data.md).

Every statement carries one of three markers: **[Decided]**, agreed with the author and open to be reopened explicitly;
**[Proposal]**, put forward by this document; **[Open]**, a known question without an answer, listed again at the end.

## 1. Rules above all the others

**[Decided]** **Without JavaScript every page shows everything** (INT-1): every route, market, row and failure. A component
filters, highlights and orders. It never hides something that cannot be brought back, and nothing exists only inside it.
A tool that needs JavaScript says so, and says what to do instead.

**[Decided]** **The server renders the neutral state** (INT-2). What the reader chose is read after mounting, through
`useReady()` and `useProfile()`. A component never touches `window`, `document` or `localStorage` before that, or the page
and the script disagree.

**[Decided]** **The tools and the pages give one answer** (INT-3). Every decision is a pure function in `logic/` with its own
tests, and both use it. A tool that does not know says so; it does not guess.

**[Decided]** **What a reader chose is never applied in silence** (INT-4). A list that starts with their market says so and
offers the rest.

## 2. The tools

| Tool | Decides with | Note |
| --- | --- | --- |
| `RouteWizard` | `route.ts`, `advice.ts` | Gives the route and what to flash, build by build |
| `VersionDecoder` | `version.ts`, `lookup.ts` | Takes a screen string or a file name; unknown builds get their neighbours |
| `HashVerifier` | `sha256.ts`, `verdict.ts` | Reads the file in pieces; nothing leaves the browser |
| `FlashTimer`, `PedalBar` | `pedal-timer.ts` | Counts from the clock, so it is right after the phone has slept; the bar follows the reader to other pages |
| `TickSteps`, `StepChecklist` | `ticks.ts` | Ticks survive a reload, and old ones say when they are from |

**[Decided]** **The timer is a second alarm, and says so** (INT-5). A page cannot be relied on to wake a phone.

**[Decided]** **Steps are ticked where they are read** (INT-6). `TickSteps` adds the boxes to the page's own numbered list.

## 3. Tables

**[Decided]** **Below 640 px a table becomes cards** (INT-7), one per row, each value with its column name. The page never
scrolls sideways; wide code and diagrams scroll inside their own box. Tables in Markdown get this from
`build/markdown-tables.ts`; in a component, use `class="data-table stack"`, table roles, and `data-label` on each cell.

## 4. Look

**[Decided]** **Colours come from the theme's variables** (INT-8), never written out. That is what makes the dark theme work.
The brand red is for links, buttons and danger. Good news is green. No meaning is carried by colour alone.

- Available: `--vp-c-brand-{1,2,3,soft}`, `--vp-c-bg{,-soft,-alt,-elv}`, `--vp-c-text-{1,2,3}`, `--vp-c-divider`,
  `--vp-c-border`, `--vp-c-gutter`, and `--vp-c-{tip,note,success,important,warning,danger,caution}-{1,2,3,soft}`.
  There is no `--vp-c-info-*`: use `--vp-c-default-soft`. `text-3` is too pale for text: borders only.
- There are no variables for radius or transition. Match the theme: `8px` blocks, `12px` cards and tags, `20px` pills;
  `transition: color .25s, border-color .25s, background-color .25s`.
- Callouts reuse the theme's markup: `<div class="custom-block warning"><p class="custom-block-title">…`.
- `.tag` (`good`, `warn`, `danger`) is the one small label. Do not name a class `warning` or `danger` on its own: the
  theme's blocks use those names.

**[Decided]** **No decorative motion** (INT-9). Only colours and borders change, in a quarter of a second. Reduced motion is respected.

## 5. Writing a component

```vue
<script lang="ts" setup>
</script>

<style lang="scss" scoped>
</style>
```

- `lang` before `setup`; styles always SCSS and scoped.
- In a scoped block `.dark .thing` does not match: `:global(.dark) .thing` does. Better: no dark rule at all.
- What is rendered in a page sits inside `.vp-doc` and inherits its margins and link colours.
- Pages import the components they use. Only `Badge`, `Content` and `ClientOnly` are global.
- A link to another page starts with `import.meta.env.BASE_URL`. `withBase()` does not exist in the tests.
- `theme/index.ts` extends the default theme. Defining `Layout` replaces it, so ours wraps it and fills slots:
  `doc-after` (date and edition), `layout-bottom` (pedal bar). Using `layout-top` or `doc-top` requires setting
  `--vp-layout-top-height` or `--vp-doc-top-height`.
- `docs/dev/components.md` shows every component. It is served by `docs:dev` and left out of the published site.

## 6. Diagrams

**[Decided]** **Inline SVG inside a component, never a file** (INT-10): a file cannot read the theme's variables.

**[Decided]** **Every diagram carries its meaning in words as well** (INT-11): `<title>`, `<desc>`, and the same content in prose in
the component itself. They hold safety information.

**[Decided]** **What can be derived from the data is** (INT-12), positions included, so a new version cannot be missing.

- `viewBox` only, no fixed size. Text stays text. No `<foreignObject>`, no `<image>`.
- Lines broken with `<tspan>` are read as one word unless every line but the last ends with a space.
- A diagram scrolls in its own box below 600 px; one drawn upright gets the class `narrow` and fits a phone.

## 7. Paper

**[Decided]** **Every page prints, and the procedure is meant to be printed** (INT-13). Controls disappear, warnings keep their
border, commands wrap, closed entries open. The date and the edition are on the sheet.

**[Decided]** **The card for the car holds step 2 on one sheet, A4 or Letter** (INT-14), with the step numbers of the page. A test
keeps the two in line.

## 8. Open questions

- **INT-Q1** The timer keeps the screen on where the phone allows it. This has never been tried on a real phone.
- **INT-Q2** Screen readers, Firefox and Safari have not been tried.

## 9. Decisions

| Id | Decision | Section |
| --- | --- | --- |
| INT-1 | Everything is shown without JavaScript | §1 |
| INT-2 | The server renders the neutral state | §1 |
| INT-3 | Tools and pages share tested functions | §1 |
| INT-4 | A choice is never applied in silence | §1 |
| INT-5 | The timer is a second alarm | §2 |
| INT-6 | Steps are ticked where they are read | §2 |
| INT-7 | Tables become cards below 640 px | §3 |
| INT-8 | Colours from the theme's variables | §4 |
| INT-9 | No decorative motion | §4 |
| INT-10 | Diagrams are inline SVG | §6 |
| INT-11 | Diagrams say it in words too | §6 |
| INT-12 | Derived from the data where possible | §6 |
| INT-13 | Every page prints | §7 |
| INT-14 | The card holds step 2 on one sheet | §7 |
