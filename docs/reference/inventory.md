---
title: File inventory
description: The SHA-256 of every firmware file, tweak package and document this project holds for the 124 Spider, with where it came from.
---

<script lang="ts" setup>
import HashTable from "@theme/components/HashTable.vue";
import SourceCite from "@theme/components/SourceCite.vue";

import { ARTIFACTS } from "../.vitepress/data/files";
</script>

# File inventory

This project holds {{ ARTIFACTS.length }} files: the firmware for three markets, the tweak packages and the documents. It
does not host them, because the firmware belongs to Mazda. What it publishes is their fingerprints, so that you can tell
whether the copy you found is the same.

[Check a file in your own browser](/firmware/obtaining#check-a-file-in-your-own-browser) does the comparison for you.
[Obtaining the files](/firmware/obtaining) says where to look for them.

## Files this project holds

The list starts with your market if the site knows it, and says so.

<HashTable />

## Files it does not hold

These are named on this site, and nobody here has seen them:

| File | Who needs it | What is known |
| --- | --- | --- |
| `cmu150_NA_70.00.335C_update.up`, `cmu150_NA_70.00.352B_update.up` | The serial route, North America | Mazda's own server still offers both<SourceCite ids="D-01" /> |
| `cmu150_EU_70.00.335C_update.up` | The serial route, Europe | MD5 `4980D1E107A37209F4D7FE42803EFB3E`<SourceCite ids="D-26" /> |
| `cmu150_EU_70.00.352B_update.up`, and both for ADR | The serial route, Europe and ADR | No published hash found. For ADR not even the name of the 352B file is confirmed |
| Fiat's own firmware, 56.00.5xx and 59.00.5xx | Nobody, on this site's routes | It does not circulate<SourceCite ids="B-01" /> |

If you have one of the missing hashes, [it would help other owners](/reference/open-questions#how-to-help).

## Everything else

The [working inventory](https://github.com/Byloth/124spider-infotainment/blob/master/research/INVENTORY.md) in the
repository lists every file and part number mentioned anywhere in the sources, lost ones included. Hardware is on
[part numbers by market](/hardware/part-numbers).
