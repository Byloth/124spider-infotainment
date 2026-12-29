---
title: Regions and file naming
description: How to read a firmware version string and an update filename, and why a 124 Spider must only be flashed with its own market's files.
---

<script lang="ts" setup>
import VersionDecoder from "@theme/components/VersionDecoder.vue";
import SourceCite from "@theme/components/SourceCite.vue";
</script>

# Regions and file naming

Two strings tell you almost everything about a firmware file before you flash it: the filename on the
stick, and the version line the car shows on screen. Both encode the same four facts — version, region,
package type, nav protocol — and reading them wrong is one of the ways people flash the wrong image.
This page is how to read them.

## The filename

Mazda's `.up` packages follow one pattern<SourceCite ids="C2-16,D-04" />:

```
cmu150_EU_70.00.100A_reinstall.up
│      │  │          │
│      │  │          └─ package type: failsafe · reinstall · update
│      │  └─ version and revision: 70.00.100, revision A
│      └─ region: NA · EU · ADR · JP
└─ platform: cmu150 (the CMU generation; constant for the 124)
```

| Fragment | In the example | What it means |
| --- | --- | --- |
| `cmu150` | `cmu150` | The head-unit generation. The same across every 124 file. |
| region | `EU` | Which regional lineage the file belongs to. ADR files say `ADR`, although the car's screen says `4A`. |
| version | `70.00.100` | The firmware version proper. |
| revision | `A` | A minor revision. A later letter is newer: `335C` is newer than `335`. The car's screen may leave it out. |
| type | `reinstall` | `failsafe`, `reinstall` or `update` — see below. |

## The on-screen string

The car shows its version under **`HOME → SETTINGS → SYSTEM → ABOUT → VERSION INFORMATION`**, and it looks
like this:

```
70.00.100A EU N
│          │  │
│          │  └─ nav protocol: N = NNG/iGO · M = Matsukone (Japan)
│          └─ region
└─ version and revision
```

The trailing letter is the piece most often misread. **`N` and `M` are the navigation protocol, not a
revision**<SourceCite ids="C2-16" />: `N` is the NNG / iGO engine used in every region except Japan, and
`M` is Matsukone (Zenrin), which only Japan uses. The revision is the letter *attached* to the version
number — the `A` in `70.00.100A` — never the one at the end.

## The region codes

| Code | Region | Covers |
| --- | --- | --- |
| `NA` | North America | US, Canada, Mexico |
| `EU` | Europe | European market cars |
| `4A` | **ADR** | Australia / NZ, the Middle East, Asia-Pacific, South Africa, South America |
| `JP` | Japan | Japan only; uses the `M` nav protocol |

`4A` is the code that surprises people. The car's screen writes the ADR region as `4A`<SourceCite ids="C2-16" />,
while the files are named `ADR`: `cmu150_ADR_70.00.100A_failsafe.up`.

::: warning Japanese cars: nobody has documented this upgrade
The Abarth 124 was sold in Japan, from October 2016<SourceCite ids="A-33" />. But no source this project has found
describes this upgrade on a Japanese car. Its firmware uses a different navigation engine, so the step that
restores navigation does not apply to it, and its images are practically impossible to obtain. **If your car's
screen shows `JP`, stop here.** Do not flash another region's files instead.
:::

For everyone else the choice is NA, EU or ADR.

## The three package types

A firmware release is not always one file<SourceCite ids="D-04,C2-16" />:

- **`_failsafe.up`** — around 7 MB. The bootloader/updater half. On a two-file build it installs
  **first**.
- **`_reinstall.up`** — 0.9 to 2.3 GB depending on region. The operating system itself. It installs
  **second**, after the failsafe.
- **`_update.up`** — a single file that folds both halves together. Every build from **70.00.335
  onward** ships this way; the older two-file split stops there.

So 70.00.100A, the community target, is a *two-file* build: you flash the failsafe, then the reinstall.
74.00.324A is a *single-file* update. Getting the order wrong on a two-file build — or flashing only one
half — is a documented way to leave the unit in an undefined state.

## Why the region has to match

The version determines what the software can do; the region determines whether it is the right software
for *your* car's hardware and market at all. The universal rule is simple: **flash your own region's
files.**

::: warning ❓ The sources disagree about what a mismatch does
Most guides treat another region's firmware as a **brick risk**. The reports that exist are milder:

- One ADR car runs NA firmware. CarPlay works; an auto-lock setting went missing<SourceCite ids="C2-16" />.
- One NA car ran EU firmware without trouble, except that the radio steps through the wrong
  frequencies<SourceCite ids="F-25" />.
- Ameridan tells owners who have **moved a car to another region** to choose the firmware of the region they are now in,
  so that the radio suits it<SourceCite ids="B-01" />.

Nobody reports a unit lost to this alone, and nobody has tested it widely. **Match the region your car's screen
shows.** If your car was imported, that is still the starting point: the choice Ameridan describes is one to make knowingly,
not by picking up the wrong file.
:::

## Decode a string

Type the version line from your car, or a filename you are unsure about, and this breaks it into its parts and tells
you which route it puts you on. It runs in your browser; nothing is sent anywhere.

<VersionDecoder />

---

**Related:** [firmware version matrix](/firmware/) · [points of no return](/firmware/points-of-no-return) ·
[obtaining and verifying files](/firmware/obtaining)
