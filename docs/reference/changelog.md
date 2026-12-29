---
title: What has changed
description: What this 124 Spider guide got wrong or did not know, and the date each correction was made. Check it against a printed copy.
---

<script lang="ts" setup>
import SourceCite from "@theme/components/SourceCite.vue";
</script>

# What has changed

Most guides to this upgrade were never corrected. This page says what this one got wrong, or did not know, and when it was
put right. If you printed a page, compare its date with the entries here.

## December 2026

The whole site was reviewed against its sources, and corrected.

**If you read the flash page before 29 December 2026, read [this section](/procedure/flash#if-the-flash-fails) again.** It told
owners whose second file would not start not to switch off, and then sent them to a recovery that begins by switching off.

**If you use MZD-AIO, [read this](/security/link-safety#mzd-aio).** The address it downloads from lapsed, and was
registered again in September 2026 by somebody unknown.

**If your update is looping with "System failure"**, two ways out over a serial console were missing.
[Troubleshooting](/recovery/#system-failure-loop) has them now.

Also corrected:

- On 74.00.311 the mp3 method was called confirmed. It rests on one report. [Build by
  build](/firmware/points-of-no-return)
- Going down to 70.00.100 with a serial console attached can bring ID7 back, by one report. The site said that it could not.
  [The serial console](/procedure/serial#at-70-00-100)
- The site now says [where to get the tools](/firmware/obtaining#the-tools), and which file goes first when going down to
  70.00.100.

- Two files have to be listed before the first is installed, and the pedal has to be pressed before the first **Install**,
  not only after the failsafe. [Step 2](/procedure/flash)
- A black screen is not always a dead unit. The diagnostic screen that the mp3 method opens has a button that switches the
  display off. [Troubleshooting](/recovery/)
- One owner lost a unit after a certificate error with the European files recommended here, with matching hashes.
  [Obtaining the files](/firmware/obtaining#eu-certificate-report)
- The Abarth 124 was sold in Japan. This guide does not cover Japanese cars, and now says so.
- Firmware files for ADR cars are named `ADR`, not `4A`.
- ID7 does not work the way the security page said, and does not start a second login service. What it leaves on the car is
  the same. The rebranding tool leaves something too. [Security](/security/)
- From Fiat 59.00.563 there are a few partial reports of the first flash; the site said there were none.
- The ROOM fuse of a 124 is F26, in the engine compartment.

New: [recovering a bricked unit](/recovery/brick), [the serial console](/procedure/serial) in one place, this section, a
second-stick rule, a timer that is still right after the phone has slept, and pages that print.

## October 2026

[Troubleshooting](/recovery/) and [downgrading](/recovery/downgrade) were written.

## September 2026

The five steps of the procedure and the hardware section were written.

## August 2026

- **28 August:** technical documentation of the unit by the reverse-engineer silverchris was added to the
  sources<SourceCite ids="F-62" />.
- **24 August:** every file was put through VirusTotal. One came back flagged: the PDF guide by 68wooley, by one scanner out
  of 65. The PDF turned out to be harmless, with nothing active inside, only nine links. **Checking those nine links
  is what found the real problem:** one led to a page on `mazdatweaks.com` that somebody else had taken over.
  [Old guides and dead links](/security/link-safety) came out of that.
- **23 August:** the research was finished: the firmware for Europe, North America and ADR was collected and hashed, and the
  tweak scripts were read by hand.
