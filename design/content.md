# Content

> **Status:** v0.1, 2026-12-29, written from what exists; to be reviewed by the author.
> **Scope:** how the pages under `docs/` are written: order, wording, citations, doubts.
> **Depends on:** [vision](vision.md), [data](data.md).

Every statement carries one of three markers: **[Decided]**, agreed with the author and open to be reopened explicitly;
**[Proposal]**, put forward by this document; **[Open]**, a known question without an answer, listed again at the end.

## 1. Structure

| Section | Answers |
| --- | --- |
| `/guide/` | Should I, can I, which route is mine |
| `/procedure/` | How, in five steps, plus the card for the car and the serial console |
| `/firmware/` | Which versions exist, what each closes, where the files are |
| `/hardware/` | What to buy and how it differs per market |
| `/recovery/` | It went wrong: symptoms, the bench, going back |
| `/security/` | What the tweaks leave on the car, and which old links are dangerous |
| `/reference/` | Sources, files, open questions, glossary, what has changed |

**[Decided]** **The site is a distillation; `research/` is the record** (CON-1). A page drops the detail of single posts and
links to the source. Where a page and the research disagree, one of them is corrected in the same change.

## 2. Order within a page

**[Decided]** **What to do first, why after** (CON-2). Somebody reads these pages in a car. The flash page puts the choice, the
pedal rule and the steps before every explanation. What to do when it fails has its own anchor and is linked from the
step where it can fail.

**[Decided]** **One sequence stays in one piece** (CON-3). A reader must never put a procedure together from two pages. When a
route needs its own order, it gets its own page, as the serial console did.

## 3. Doubts

**[Decided]** **⚠️ means one report, or not confirmed; ❓ means the sources disagree or nobody knows** (CON-4). No sign means two
independent sources, Mazda's own documents, or a file read by this project. The signs are explained on every page of the
procedure and on `/reference/`.

**[Decided]** **Reasoning is labelled as reasoning** (CON-5). Where no source answers and the reader still has to act, the page
gives the advice, says that it is reasoning, and shows what it rests on.

**[Decided]** **No winner where the sources name none** (CON-6). Both costs are stated. ID7 against the mp3 method is the model.
A recommendation of this site is called one.

**[Decided]** **The full "not tested on a car" box is on every page of the procedure and of recovery** (CON-7).

## 4. Citations and numbers

**[Decided]** **A citation follows the sentence it supports**: `<SourceCite ids="B-04,C2-25" />` (CON-8). It must support that
sentence, not the topic. A statement taken from a file held here says so instead.

**[Decided]** **Quotations are exact** (CON-9), typing mistakes included, and dialogs are quoted from the script that shows them.

**[Decided]** **A number that lives in the data is read from the data** (CON-10): `{{ LINKS.length }}`, never typed.

**[Decided]** **A fact that depends on the market is given for every market at once** (CON-11), never behind a choice.

## 5. Wording

**[Proposal]** Short sentences, for readers whose first language may not be English. Name the thing on the screen by the words
on the screen. The first use of a term on a page of the guide carries its definition (`GlossaryTip`). (CON-12)

**[Decided]** **Nothing on a domain that was taken over is ever a link** (CON-13), whatever that page serves today.

## 6. Corrections

**[Decided]** **A correction that changes what a reader should do is listed on `/reference/changelog`, with its date** (CON-14).
People print these pages.

**[Decided]** **The last step before a page is done is reading it as built** (CON-15), from top to bottom, as text. Presentation
faults are invisible in the source.

## 7. Traps of Markdown here

- Containers are only `::: info | tip | warning | danger | details`. `::: caution`, `note` and `important` print as text, with
  no error.
- Data fields are shown as text, not as Markdown. A test rejects asterisks and backticks in them.
- An anchor that something links to gets an explicit id: `## Title {#id}`.

## 8. Decisions

| Id | Decision | Section |
| --- | --- | --- |
| CON-1 | The site distils, `research/` records | §1 |
| CON-2 | What to do first, why after | §2 |
| CON-3 | One sequence in one piece | §2 |
| CON-4 | The meaning of ⚠️ and ❓ | §3 |
| CON-5 | Reasoning is labelled | §3 |
| CON-6 | No winner where the sources name none | §3 |
| CON-7 | The "not tested" box in full on every page | §3 |
| CON-8 | Citations after the sentence they support | §4 |
| CON-9 | Exact quotations | §4 |
| CON-10 | Numbers come from the data | §4 |
| CON-11 | Every market at once | §4 |
| CON-13 | No link to a taken-over domain | §5 |
| CON-14 | Corrections are listed with their date | §6 |
| CON-15 | Read every page as built | §6 |
