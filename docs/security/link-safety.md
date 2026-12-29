---
title: Old guides and dead links
description: Old CarPlay guides send 124 Spider owners to a domain that now serves a scam site. Which links are safe, dead or taken over.
---

<script lang="ts" setup>
import LinkStatus from "@theme/components/LinkStatus.vue";
import LinkTable from "@theme/components/LinkTable.vue";
import SourceCite from "@theme/components/SourceCite.vue";

import { LINKS, UNSAFE_LINKS } from "../.vitepress/data/links";
</script>

# Old guides and dead links

::: danger The guide everyone still follows points at a site that is no longer what it was
68wooley's *CarPlay / Android Auto Upgrade HowTo, Part 1* is still the reference document for this
upgrade. It is still bundled inside the firmware packages circulating today, and it is still what people
are handed when they ask how to do this. For owners on firmware 59 it says to follow
**`https://mazdatweaks.com/serial/`**<SourceCite ids="C2-13,A-02" />.

Checked in August and again in December 2026, that page serves an **Indonesian lottery and gambling site**. Meanwhile
`mazdatweaks.com/` itself still renders a perfectly plausible "Mazda AIO Tweaks" homepage.

**The working front page is what makes this dangerous.** A reader who follows the guide's link lands on a
page that is obviously wrong, backs up one level to check the site is legitimate, sees something that
looks exactly like the tool's real homepage, and concludes they mistyped. There is no cue that anything
has changed hands.

**Nothing on that domain should be run, downloaded or trusted** — including the pages that look harmless.
`/id7/`, the other one the guides lean on, has returned 404 since August
2025<SourceCite ids="C2-09,F-52b" />, which is fine today and is not a promise about tomorrow: whoever
serves a gambling site from `/serial/` decides what `/id7/` returns next. Nothing on
`mazdatweaks.com` is clickable anywhere on this site, whatever its own status says.

The surviving copy of the real material is the author's own GitHub repository,
<LinkStatus url="https://github.com/Trevelopment/mazdatweaks" label="Trevelopment/mazdatweaks" />.
:::

## The register

These are the addresses that the guides in circulation send people to, with what is there now.
**{{ LINKS.length }} addresses, of which {{ UNSAFE_LINKS.length }} are dead or hostile.** The
[sources](/reference/sources) this site cites have their own status, on their own page.

<LinkTable />

Read the pattern rather than the individual rows. Almost every mirror this community relied on is gone,
and they failed in different ways:

- **HiDrive** — the canonical firmware index for years, linked from every guide. Its share API now answers
  `Not Found: share`. Not moved, not reorganised: removed.
- **MEGA** — two separate folders, one from 2018 and one from 2021. The 2021 one is the nastier failure,
  because the page still opens and simply shows nothing, which reads as a mistake at your end.
- **1fichier, OneDrive behind a `bit.ly`** — dead and 403 respectively. The shortened link is the worst
  case of all: you cannot tell from the URL what it pointed at or who shared it, so there is nothing to
  search for once it stops working.
- **`mazdatweaks.com`, `trevelopment.win` and `mazdatweaks.win`** — the three that did not die. Other people have
  them now.

Takedown pressure is the obvious explanation for most of these: this is proprietary Mazda firmware, and
every host that ever mirrored it in volume eventually stopped. It is also why this site hosts no binaries
of its own — see [obtaining firmware](/firmware/obtaining) for what it does instead.

## If you use MZD-AIO {#mzd-aio}

MZD-AIO is the community's tweak installer, a program for Windows, Mac and Linux. Its last version, 2.8.6, is from 2020 and still
does its job. But it was written when its author held `trevelopment.win`, and that name lapsed. **It was registered again on
4 September 2026, and now shows a domain-parking page.** Nobody here knows who holds it. This project read the program's public code<SourceCite ids="C1-01" /> to see what that means:

- **Two of its downloads go there:** the colour schemes in the Download menu, and the speed camera patch. The program opens
  the address in a hidden window, without encryption, takes whatever ZIP it is offered, and unpacks it on your computer
  without checking it. Today the address serves a parking page. Whoever holds the name can change that at any moment.
- **Its buttons and help links go there too**, the one for the serial instructions included.
- **Its automatic updates do not.** They came from Bintray, a service that closed in 2021, and no longer arrive.

So: get the program from its [Releases page on GitHub](https://github.com/Trevelopment/MZD-AIO/releases), not with the
Download button above its description, which leads to `mazdatweaks.win`. Use it with the computer **offline**: nothing this
site asks of it needs a connection. Do not use its Download menu.

The packages this site relies on do not have this problem. The rebranding tool, the ID7 packs and the mp3 method run on the
car and download nothing. One message of the rebranding tool, for a version it does not know, asks you to e-mail an
address at `mazdatweaks.com`. Whoever holds the domain reads what is sent there.

## Reading a guide you found somewhere else

Most of the material about this upgrade was written between 2018 and 2022 and has not been touched since.
It is still largely correct about the car. It is almost entirely wrong about where to get things.

**Work out roughly when it was written.** If it treats 70.00.335 as the end of the road — "install ID7
first or you will never tweak again" — it predates May 2025 and does not know about the mp3
method<SourceCite ids="B-04,A-13" />. That is not a small omission: it is the difference between "your car
is permanently locked" and "there is a route, though a less proven one".

**Distrust every download link in it, and check the ones you follow.** Assume the file is gone; the useful
part of an old guide is the procedure, not the URL. If a link does resolve, that is not reassurance — the
`mazdatweaks.com` case is precisely a link that still works.

**Check anything you are about to run
[in your own browser](/firmware/obtaining#check-a-file-in-your-own-browser).** That page compares yours with the
files this project holds, without uploading it anywhere; [the inventory](/reference/inventory) lists them all. A file that hashes to a value nobody has published is not necessarily bad,
but it is not the file the guide was written about.

**Prefer the author's own copy.** Where a package still exists in the place its author put it —
Ameridan's blog, the Trevelopment and mzd-evo repositories on GitHub — take it from there rather than from
a re-host, even a convenient one.

::: tip If you find something we have not
Link health here is a snapshot, dated in the table above. If a host in that list has changed state, or you
find a guide pointing somewhere we have not checked, that is worth recording — see
[open questions](/reference/open-questions).
:::

---

**Related:** [what the tweaks leave on your car](/security/) ·
[obtaining firmware](/firmware/obtaining) · [sources](/reference/sources)
