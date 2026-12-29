# 13 — Review and remediation: notes

Journal of the decisions behind `TODOs/13-review.md` and its area files. Append at the end; never edit an entry.

## 2026-12-29 — Q10 — Everything in the plan is done

- **Now:** the 77 tasks, the pages that were missing (`10`, `11`) and the verification (`12`).
- **Decided by:** the author.

## 2026-12-29 — Q9 · 13c #14 — The "not tested on a car" box stays in full on every page

- **Considered:** one line on steps 3 to 5 and on `/recovery/downgrade`, because repetition teaches readers to skip it.
  Rejected: somebody can arrive on any of those pages from a search or a link.
- **Decided by:** the author, against the proposal of the review.

## 2026-12-29 — 13a #1 — A flash that has not shown its bar: stay powered

- **Was:** "do not switch off", followed by Mazda's recovery, which starts by switching off.
- **Now:** two states, told apart by whether the progress bar has appeared. Before the bar: stay powered and try the
  second stick. After it: Mazda's recovery.
- **Why:** Mazda limits its recovery to an update whose bar has appeared [F-50]. At least ten owners switched off, or lost
  power, after the failsafe and before the reinstall started, and every one ended with a black screen [F-19, F-22, F-23,
  F-37, F-40].
- **Not proven:** nobody has reported doing this on a 124. The page says that it is reasoning.
- **Decided by:** the review, with the author's approval of the plan.

## 2026-12-29 — Q4 · 13a #11 — Japan is not covered

- **Was:** the site said the 124 was never sold in Japan, and offered Japan as a market.
- **Now:** it says that the Abarth 124 was sold there and that no source documents the upgrade. The Japanese rows stay in
  the firmware tables, as information.
- **Decided by:** the author.

## 2026-12-29 — Q5 · 13c #5 — The status of a file is computed

- **Was:** a status typed by hand, which never said "verified" although 18 files met the definition.
- **Now:** `statusOf()` derives it from provenance, published hashes and scan.
- **Why:** the EU and ADR files were called corroborated by two sources that turned out to be one. A computed status
  changes when the evidence does.
- **Decided by:** the author.

## 2026-12-29 — 13e #2 — Ids are taken as written

- **Was:** `sourceById` padded `A-3` to `A-03`, because the research documents seemed to write ids both ways.
- **Now:** only the full form resolves, and section references are spelled `[raw/A §3]`.
- **Why:** `[A-3]` meant section 3 of report A. Padded, seven such references became citations of an unrelated forum thread,
  and nothing could notice.

## 2026-12-29 — Q11 · 13e #11 — No offline copy of the site

- **Now:** paper: every page prints, and the card for the car holds step 2 on one sheet. A page that was open stays open
  without signal. The offline copy moved to `99-deferred.md`.
- **Why:** an old safety text that looks current is a new risk, and paper with a date on it covers a garage without signal.
- **Decided by:** the author asked to decide after the printed pages and the card existed. They do, and they are enough.

## 2026-12-29 — 13e #12 — Two download domains were taken over, one of them after August

- **Found:** the first run of `check:links`. `trevelopment.win` did not resolve in August; it was registered again on
  2026-09-04 and shows a domain-parking page. `mazdatweaks.win` uses the same service. MZD-AIO 2.8.6 downloads two ZIPs
  from the first over plain HTTP and unpacks them unchecked (its `main.js`, archived in the private repository).
- **Why it matters here:** the link register called one of them dead, which reads as harmless.
- **Learned:** a dead domain is not a final state. Check the title of a page, not only its status, and check again.

## 2026-12-29 — 13e #13 — Every page names its edition

- **Now:** the date the page changed, the date of the edition and its commit, in the page itself.
- **Considered:** replacing VitePress's own "Last updated" component through an alias. A layout slot does the same without
  depending on the name of an internal file.

## 2026-12-29 — A reader without context went through the whole site

- **Found, and corrected against the original posts:** two reported ways out of the "System failure" loop that the pages did not
  have [F-54b, F-19]; the mp3 method called confirmed on 74.00.311, where the source cited only announced a try [C2-17] and
  the one real report is on another Mazda [F-19]; the statement that 70.00.100 cannot be given ID7 again, against a post in
  a thread the site cites [C2-11]; no page that said where the tools are; "second stick" with two meanings.
- **Decided: failsafe first when going down to 70.00.100.** The sources disagree, and four places on the site gave four
  answers. It is Mazda's order for these files, it has worked on the way down, and the other order has a known failure on the
  way up. Labelled as a choice.
- **Learned:** the gate was green throughout. It proves that a citation exists, not that it supports its sentence.
