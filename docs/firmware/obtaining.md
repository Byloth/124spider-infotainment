---
title: Obtaining and verifying files
description: Where the 70.00.100 firmware for each market can be found, how to check its hash in your browser, and how to test the USB stick.
---

<script lang="ts" setup>
import DownloadSources from "@theme/components/DownloadSources.vue";
import HashVerifier from "@theme/components/HashVerifier.vue";
import SourceCite from "@theme/components/SourceCite.vue";

import { UNSCANNABLE } from "../.vitepress/data/files";
</script>

# Obtaining and verifying files

Firmware is the one thing this upgrade needs that you cannot make yourself, and it is proprietary Mazda
software — so where it comes from, and whether the copy you got is the real thing unmodified, is a safety
question, not a licensing footnote. A tampered or truncated image can brick the unit.

**This project hosts none of it.** What it does instead is publish the hashes and the provenance, so that
whatever you obtained, from wherever you obtained it, you can check it against a known-good value before
you flash. This page is how.

## Where the files come from, per region

The picture is not the same in every market, so the honest ranking below is region-dependent.

### North America needs no mirror

Mazda's own dealer CDN still serves the NA files, first-party and free<SourceCite ids="D-01" />:

```
https://s3.amazonaws.com/tsd.mazdausa.com/MAZDA_CONNECT/<filename>
```

A direct GET of a known object works; *listing* the bucket is denied, so you need the exact filename (the
matrix and the hash tables below give them). Four NA files downloaded this way matched the community-
published MD5s exactly — which is strong evidence the CDN copies are genuine and unmodified. If you are in
NA, this is the best source there is: the manufacturer, at no cost.

### Europe and ADR return 403 there

The same CDN refuses EU and ADR objects. For those regions the realistic options, best first:

- **The 124spider.org community bundles** — Google-Drive archives holding the failsafe, the reinstall and
  the tweak packages together, free, and matching the hashes the community has
  published<SourceCite ids="A-12" />. This is what the project itself holds for EU and ADR. ⚠️ One owner lost a
  unit while using the EU bundle: [read this first](#eu-certificate-report).
- **The paid official EU portal** — `mazdashare.com/mtds`, Mazda's own paid distribution.
- **Resellers** — €29–39 for a stick or a download. They work, but you are paying for a file you can
  verify is identical to a free one.

Whatever the source, the rule is the same: **verify before you flash.** A convenient link is not a
trustworthy file; the hash is what makes it trustworthy.

The register below tracks the **durable public distribution points**, ranked first-party first, with each
one's health as last checked — a dead entry like HiDrive is kept precisely to mark it dead. The
124spider.org bundles are not among them because they reach owners as shared Google-Drive links, the kind
that come and go: the [link register](/security/link-safety) already lists several such shares
(OneDrive, 1fichier, MEGA) that have since died. The bundles themselves are pinned here by their
**hashes**, in the [inventory](/reference/inventory), which is what lets you
verify a copy no matter which short-lived link you got it from.

<DownloadSources />

### 70.00.335C and 352B {#335-and-352}

Only the serial route uses these, and one of the two ways down from 70.00.367. This project holds neither.

- **North America:** Mazda's server, as above: `cmu150_NA_70.00.335C_update.up` and
  `cmu150_NA_70.00.352B_update.up`<SourceCite ids="D-01" />. No published hash was found for either; the source is the
  manufacturer.
- **Europe:** 335C has been seen at a reseller, and has a published MD5,
  `4980D1E107A37209F4D7FE42803EFB3E`<SourceCite ids="D-26" />. No free source is known for either build.
- **ADR:** nothing is known, not even whether the 352B file has the name one would expect.

If you cannot get them, there is a [variant of the serial route that ends on 70.00.100](/procedure/serial#at-70-00-100) ⚠️, and
the [mp3 method](/procedure/rebrand#id7-v2), which needs neither.

## Where the tools come from {#the-tools}

Take them from the place their author put them, and [check them](#check-a-file-in-your-own-browser) all the same.

| File | Who needs it | From |
| --- | --- | --- |
| `MazdaToFiatV70AIO.zip` | Every route | [Ameridan's MediaFire](http://www.mediafire.com/file/zj0cp690a7x5rq1/MazdaToFiatV70AIO.zip/file)<SourceCite ids="B-01" /> |
| `autorun_copy_to_usb.zip` (ID7) | Install ID7 from USB, then flash | [Ameridan's MediaFire](http://www.mediafire.com/file/0r6pzhongok9h0u/autorun_copy_to_usb.zip)<SourceCite ids="C2-25" /> |
| `mzd-connect-1-root-main.zip` | The mp3 method | [Its GitHub page](https://github.com/mzd-evo/mzd-connect-1-root): *Code*, then *Download ZIP*<SourceCite ids="B-04" /> |
| `ID7_Recovery_XX.zip` (ID7 v2) | The serial console, on 70.00.335 or 352 | [`XX.zip` on GitHub](https://github.com/Trevelopment/cmu-autorun/releases/download/1/XX.zip)<SourceCite ids="C2-22" />, the same file under another name |

The first two reach MediaFire's page, where the real button is the one with the file's name and size. Anything else it
offers is an advertisement.

## The hashes to check against

Below are the checksums for **70.00.100A**, the [community target](/firmware/#v70-00-100a), one small
table per region. Each build is two files, the failsafe and the reinstall. The text under each table says who published
the MD5s. **The SHA-256 of every file the project holds is in the [file inventory](/reference/inventory).**

The MD5 is what ties a file to what the community published years ago. It is a weak hash cryptographically,
but here it is doing archival matching, not defending against a forger — a match tells you your copy is
the same file everyone else has been flashing.

### North America — from Mazda's CDN

| File | Bytes | MD5 |
| --- | --- | --- |
| `cmu150_NA_70.00.100A_failsafe.up` | 7,088,769 | `9324d1907c2c722738b0a389de73e91d` |
| `cmu150_NA_70.00.100A_reinstall.up` | 925,592,239 | `da7667967e62e324c4ef457de4a262bf` |

Both MD5s match the values published on the mazda3revolution forum<SourceCite ids="F-19" />, and the files came straight
from Mazda<SourceCite ids="D-01" />.

### Europe — from the community bundle

| File | Bytes | MD5 |
| --- | --- | --- |
| `cmu150_EU_70.00.100A_failsafe.up` | 7,078,085 | `cc485f4f16541cd803f615df42dc3512` |
| `cmu150_EU_70.00.100A_reinstall.up` | 2,355,206,863 | `d5c042588b5de7f0d72e02b03ec78590` |

The reinstall MD5 `d5c042…` was published in one comment on Ameridan's blog<SourceCite ids="B-01" />, and the
community bundle's file has it. A rival value, `279f1b81…`, belongs to one owner's older copy. A car with
tweaks on it refused that copy with *"Invalid packet certificate"*. By the owner's account the same copy had
installed on other cars before<SourceCite ids="A-01" />, so it is not shown to be bad.

::: warning One owner lost a unit with these EU files {#eu-certificate-report}
In June 2025 an Abarth 124 owner used the EU bundle and got *"Failed to validate package certificate"*, then
"requested update package is missing" on the second try. When the car was turned on again, the unit was
dead. The owner then checked: **the hashes matched**, on a stick that was new<SourceCite ids="A-12" />.

It is a single report ⚠️. But the certificate error has now been seen with both EU files, and **its cause is
unknown**. A matching hash tells you that you have the same file as everyone else. It does not promise that the
unit will accept it. That is why step 1 asks for [a second stick](/procedure/prepare#a-second-stick), and why
step 2 says [not to switch off](/procedure/flash#before-the-bar).
:::

::: warning The EU hashes rest on one publisher
The EU reinstall MD5 was published once<SourceCite ids="B-01" />, by someone sharing the file. The bundle's copy
matches it, but the hash and the file may come from the same person<SourceCite ids="A-12" />. That is corroboration, not
two independent sources. It is the best the research could establish for the EU. The ADR pair below is stronger.
:::

### ADR — from the community bundle

| File | Bytes | MD5 |
| --- | --- | --- |
| `cmu150_ADR_70.00.100A_failsafe.up` | 7,089,960 | `46d7a81af84845eea30557146221f303` |
| `cmu150_ADR_70.00.100A_reinstall.up` | 1,917,094,531 | `afb5cf9ac044459c2a494c6b1eb46dd9` |

Both ADR halves match MD5s published on the mazda3revolution forum<SourceCite ids="F-19" />, by someone other than the
people who share the bundle. That is why the ADR pair is the better supported of the two.

## Check a file in your own browser

Choose a `.up` file, or a tweak package. The page computes its SHA-256 on your machine and says whether it is one this
site knows. Check the copy that is **on the stick**, not only the download.

<HashVerifier />

## Two things a hash cannot tell you

::: danger Test the USB stick before you flash — this is the number-one brick cause
A failing or fake-capacity USB stick that corrupts the image mid-write is the **single most common cause
of a failed flash**, and a failed flash can brick the unit. Verify the *stick*, not just the file: write
it full with **H2testw** and confirm every byte reads back, before you put a firmware image on it. This
step comes from ASH8's own verification guide, a document the project recovered, and it belongs here — before the flash — not buried in the procedure.
:::

And a clean checksum is not a clean bill of health for the largest files. **{{ UNSCANNABLE.length }} of
the files this project holds, firmware images and the bundles they came in, exceed VirusTotal's analysis cap entirely**
— they run past 650 MB, so they
cannot be scanned by hash, by upload or by URL (this project tried all three). For those, a matching MD5
tells you the file was not altered in transit from the community copy; it tells you nothing about what is
inside. That is a limit to state, not to paper over — the full reasoning is on
[what the tweaks leave on your car](/security/).

---

**Related:** [firmware version matrix](/firmware/) · [regions and file naming](/firmware/regions) ·
[points of no return](/firmware/points-of-no-return) · [old guides and dead links](/security/link-safety) ·
[the file inventory](/reference/inventory)
