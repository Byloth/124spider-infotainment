---
title: How to read this site
description: What the warning signs and source codes on this site mean, and what a file has to pass before it is called verified.
---

<script lang="ts" setup>
import SourceCite from "@theme/components/SourceCite.vue";

import { statusOf, ARTIFACTS } from "../.vitepress/data/files";
import { SOURCES } from "../.vitepress/data/sources";

const statuses = [...new Map(ARTIFACTS.map((a) => [statusOf(a).id, statusOf(a)])).values()];
</script>

# How to read this site

The rest of the site tells you what to do. This section is what it stands on, and how to tell a solid statement from a
thin one.

::: warning Nothing on this site has been tested on a car by this project
It is a synthesis of community reports and Mazda's own documents. The tidy layout is presentation, not proof.
:::

## The signs

| Sign | What it means |
| --- | --- |
| *(nothing)* | Two or more independent sources agree, or the statement comes from Mazda's own documents or from a file this project holds |
| **⚠️** | One report only, or not confirmed. It may well be true. Nobody else has said so |
| **❓** | The sources disagree, or nobody knows. Where they disagree, the page gives both sides |

They stay in the text on purpose. A page that read more smoothly without them would be less true.

## The codes

A code such as <SourceCite ids="B-01" /> leads to the row of that source on [the list of sources](/reference/sources),
{{ SOURCES.length }} in all. The letter says where it was found:

| Code | Where |
| --- | --- |
| **A** | The 124spider.org forum |
| **B** | Ameridan's blog |
| **C1, C2** | The tweak tools, and which of them work on which firmware |
| **D** | Where the firmware can be obtained, and Mazda's official documents |
| **E** | The hardware kit |
| **F** | Failures, recovery and going back |

A statement with no code comes from this project's own reading of a file it holds, and says which.

## What "verified" means for a file

The status of a file is worked out from the evidence, not chosen:

<dl class="statuses">
<div v-for="s in statuses" :key="s.id"><dt>{{ s.label }}</dt><dd>{{ s.meaning }}</dd></div>
</dl>

Some files can never be called verified: they are larger than any malware scanner accepts. And no status promises that
your unit will accept a file ([one report](/firmware/obtaining#eu-certificate-report) shows why).

## Where the full record is

This site is a distillation. The [repository](https://github.com/Byloth/124spider-infotainment) holds the research it was
made from, post by post:

- [`FIRMWARE-MATRIX.md`](https://github.com/Byloth/124spider-infotainment/blob/master/research/FIRMWARE-MATRIX.md): every version, with its sources
- [`PROCEDURE-DRAFT.md`](https://github.com/Byloth/124spider-infotainment/blob/master/research/PROCEDURE-DRAFT.md): the procedure as reconstructed, and the reading of the tweak scripts
- [`INVENTORY.md`](https://github.com/Byloth/124spider-infotainment/blob/master/research/INVENTORY.md): every file and part mentioned anywhere
- [`OPEN-QUESTIONS.md`](https://github.com/Byloth/124spider-infotainment/blob/master/research/OPEN-QUESTIONS.md): the working list behind [open questions](/reference/open-questions)

## In this section

[Sources](/reference/sources) · [file inventory](/reference/inventory) · [open questions](/reference/open-questions) ·
[glossary](/reference/glossary) · [what has changed](/reference/changelog)

<style lang="scss" scoped>
.statuses div { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-bottom: 8px; }
.statuses dt { flex: 0 0 170px; font-weight: 600; }
.statuses dd { flex: 1 1 260px; margin: 0; color: var(--vp-c-text-2); }
</style>
