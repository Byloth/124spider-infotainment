---
title: Sources
description: Every forum thread, blog post and Mazda document behind this 124 Spider guide, with its author, state and how far to trust it.
# The table needs the width.
aside: false
---

<script lang="ts" setup>
import SourceTable from "@theme/components/SourceTable.vue";

import { SOURCES } from "../.vitepress/data/sources";

const gone = SOURCES.filter((s) => s.status === "dead" || s.status === "hijacked").length;
const blocked = SOURCES.filter((s) => s.status === "bot-blocked" || s.status === "login-walled").length;
</script>

# Sources

Every citation on this site leads to a row below.

## Whose work this is

Other people worked this out, on their own cars, and wrote it down for free. This site collects, dates and compares what
they found. It would not exist without them:

- **68wooley** wrote the guide every 124 owner starts from, and built the rebranding tool with Ameridan.
- **Ameridan** has documented this unit for ten years, and still answers.
- **Trezdog44**, with **Siutsch** before, made MZD-AIO, which the tools here are built on. **id7** wrote the scripts that carry
  that name.
- **madfiat** brought the mp3 method to the 124, from the people who found it on the MX-5 forum.
- **raoulh**, **majbthrd** and the owners in the "Black screen" thread worked out how to bring a dead unit back.
- **ASH8**, **Tristan-cx5**, **124geek** and many others answered the same questions for years.

## Why so many cannot be opened

{{ blocked }} of the {{ SOURCES.length }} sources are behind a wall. The forums that hold most of this knowledge
(124spider.org, mazda3revolution, mazda6club, mazdas247) now ask visitors' browsers to solve a puzzle, and turn scripts
away; one asks for an account. A person with a browser can usually read them. This project read most of them through the
Wayback Machine.

{{ gone }} more are gone, or taken over by someone else. Nothing on a domain that was taken over is a link here
([old guides and dead links](/security/link-safety)).

This project keeps a private copy of what it read, to check its own citations. The copies belong to their authors and are
not republished;
[the public list](https://github.com/Byloth/124spider-infotainment/blob/master/research/ARCHIVE-MANIFEST.tsv) records the
address and SHA-256 of each one.

## The list

**Trust**, from A to D: **A** is an official document, or a file checked against its hash. **B** is an experienced author
whom others confirm. **C** is a single report, or a shop's claim. **D** is advertising.

<SourceTable />
