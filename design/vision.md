# Vision

> **Status:** v0.1, 2026-12-29, written from what exists; to be reviewed by the author.
> **Scope:** what this project is for, for whom, and what it will not do.
> **Depends on:** nothing. The other documents depend on it.

Every statement carries one of three markers: **[Decided]**, agreed with the author and open to be reopened explicitly;
**[Proposal]**, put forward by this document; **[Open]**, a known question without an answer, listed again at the end.

## 1. What it is

**[Decided]** **One place that holds everything needed to bring CarPlay and Android Auto to a Fiat or Abarth 124 Spider**
(VIS-1). Fiat never released the firmware that Mazda did for the same unit, so owners flash Mazda's and then put the Fiat
branding and the navigation back. The knowledge exists, spread over forum threads, one blog and file hosts that keep
disappearing. The project collects it, dates it, checks it against its sources and publishes it as a website in English.

**[Decided]** **Honesty is the product** (VIS-2). Every owner can already find a guide that sounds sure of itself. What they
cannot find is one that says which parts rest on a single post, where two sources contradict each other, and what nobody
knows. A page that reads better because a doubt was left out is worse than the thread it replaces.

## 2. For whom

**[Decided]** **Owners of a 124 Spider, 2016–2019, with the 7-inch screen** (VIS-3). They may never have opened a dashboard.
Mazda owners go to a dealer; Mazda sources are used freely, because the hardware and the firmware are the same.

**[Decided]** **Every owner equally** (VIS-4): Europe, North America and ADR, and every starting firmware. No route is the
default because it suits somebody's car, the maintainer's included. What concerns that car is in
`research/MAINTAINER-CAR.md` and nowhere else.

**[Decided]** **Japan is not covered** (VIS-5). The Abarth 124 was sold there, and no source documents the upgrade on a
Japanese car. The site says so instead of leaving it to be discovered.

## 3. What a reader must be able to do

1. Decide whether to do it at all, knowing the cost and the four steps that cannot be undone.
2. Find their own route from the version on their screen.
3. Follow it in the car, on a phone or on paper, without signal.
4. Know what to do when it stops, in the first minute.
5. Check that a file is the one the guide means, without trusting whoever gave it to them.
6. Follow any statement back to who said it.

**[Decided]** **Safety comes before completeness, and completeness before looks** (VIS-6). A mistake here costs somebody a
dead unit. When an instruction and its source disagree, the page is wrong until shown otherwise.

## 4. What it does not do

**[Decided]** **It hosts no binaries** (VIS-7). The firmware is Mazda's, and every public mirror this community had is gone.
The site publishes fingerprints and compares files in the reader's browser.

**[Decided]** **It does not claim to have tried anything** (VIS-8). No instruction has been tested on a car by this project, and
every page of the procedure says so in full. The maintainer's own car may one day be the first test: a separate task,
after the site.

**[Decided]** **Only what a complete upgrade needs** (VIS-9). Cosmetic tweaks and extra features are out of scope.

## 5. Open questions

- **VIS-Q1** When a real car has been through the procedure, how is that shown on the pages that say "not tested"?
- **VIS-Q2** Italian. The structure is ready for it (see [delivery](delivery.md)). A safety text in two languages can say two
  different things, and nobody has decided how that would be prevented.

## 6. Decisions

| Id | Decision | Section |
| --- | --- | --- |
| VIS-1 | One place with everything a 124 needs for CarPlay and Android Auto | §1 |
| VIS-2 | Honesty is the product: doubts reach the reader | §1 |
| VIS-3 | For 124 owners with the 7-inch screen | §2 |
| VIS-4 | Every market and starting firmware equally | §2 |
| VIS-5 | Japan is not covered, and the site says so | §2 |
| VIS-6 | Safety, then completeness, then looks | §3 |
| VIS-7 | No binaries hosted | §4 |
| VIS-8 | No claim of having tried anything | §4 |
| VIS-9 | Only what a complete upgrade needs | §4 |
