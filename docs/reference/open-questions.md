---
title: Open questions
description: What nobody knows yet about upgrading a 124 Spider to CarPlay and Android Auto, and how a report from your car would help.
---

<script lang="ts" setup>
import SourceCite from "@theme/components/SourceCite.vue";
</script>

# Open questions

What this project does not know, after reading everything it could find. If a page seems to hesitate, the reason is
probably here.

## Questions that could change your decision

### Does staying powered save a unit whose reinstall will not start? ❓

This site tells you to stay powered and try again. That is reasoning: at least ten owners switched off in that state, and
every one of them ended with a black screen<SourceCite ids="F-19,F-22,F-23,F-37,F-40" />. Nobody has reported doing what the page says on a
124, for better or worse. [What to do](/procedure/flash#before-the-bar)

### Why does a unit refuse a file whose hash is right? ❓

An Abarth owner got a certificate error with files that matched their published hashes, and lost the
unit<SourceCite ids="A-12" />. The stick is the usual suspect, and it was new. Nobody knows.
[The account](/firmware/obtaining#eu-certificate-report)

### Is there a way out of the 2 % loop? ❓

One 124 owner tried every size of stick and a serial console, and bought another unit<SourceCite ids="F-63" />. One
second-hand report says that Mazda's recovery worked for somebody<SourceCite ids="F-57" />.
[What is known](/recovery/#system-failure-loop)

### Can 70.00.100 be flashed straight over Fiat 59.00.562 or 563? ⚠️

Probably. There are five partial reports, and none names both ends of the step.
[All five](/guide/eligibility#from-59-00-563)

### How far does the mp3 method reach? ❓

It is confirmed on 70.00.100, 74.00.311 and 324, and two owners have used it on factory v59. There is one report on
70.00.367 and an unfinished one on 70.00.335. Nobody has written about 352, 74.00.230 or the other v59 builds.
[Build by build](/firmware/points-of-no-return#what-2025-changed-—-and-what-it-did-not)

### Does the original USB hub drive a keyboard? ⚠️

Two owners used the method before fitting the new hub, going by their own wording. Neither says it outright.
[The test to do first](/procedure/prepare#test-the-keyboard)

### Which file goes first when going back a version? ❓

Both orders have worked. [What is known](/recovery/downgrade#❓-which-file-first-unresolved)

### Which firmware do wireless hubs need? ❓

One experienced author says 74.00.200 or later; sellers and some owners say any v70.
[Both sides](/hardware/oem-vs-clone#wireless-carplay-clones-and-the-firmware)

## Smaller ones

- **Serial wiring:** two sources name the two pins the opposite way round. Almost certainly one names them from the unit's
  side and one from the adapter's. The page says to swap them if nothing appears.
- **70.00.110 to 150:** no source says how tweaks behave on these builds.
- **An automatic's selector:** nobody says whether it leaves P once the battery is disconnected. The page has you select N
  first.
- **DISPLAY TOGGLE:** whether that button is there on every build during the mp3 method.
- **The current hub, `TK78-66-9U0E`:** nobody has reported fitting it to a 124.
- **The navigation card with another unit:** what happens to it on a 124.
- **Wi-Fi on ADR units:** whether Mazda left it on.
- **Uninstalling ID7 and flashing again:** whether that really clears what ID7 replaced.

## What nobody could read

- The post that started the **mp3 method**, on the miata.net forum: it needs an account.
- Pages 3 to 7, 15 and 21 of the **124spider.org how-to thread**, and several later threads about hubs: never saved
  anywhere public.
- A document on Scribd titled **"EU N CMU HASH Value"**, which may hold the missing European hashes.

## How to help {#how-to-help}

One first-hand report is worth more than any amount of reading. If you have done any of this on your own car, **especially if
it went wrong**, write down:

1. the exact version string before and after, letters included;
2. the names of the files, and whether you checked their hashes;
3. what the screen showed, step by step, and what you did.

Then open an [issue on GitHub](https://github.com/Byloth/124spider-infotainment/issues). A photo of the screen helps. If you
can read one of the sources above, the same address is right for that.
