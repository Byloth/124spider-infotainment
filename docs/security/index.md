---
title: What the tweaks leave on your car
description: What ID7 and the rebranding tool leave on the unit of your 124 Spider, who could reach it, and what the malware scans found.
---

<script lang="ts" setup>
import Id7Mechanism from "@theme/components/diagrams/Id7Mechanism.vue";
import RouteComparison from "@theme/components/diagrams/RouteComparison.vue";
import SourceCite from "@theme/components/SourceCite.vue";

import { ARTIFACTS, UNSCANNABLE } from "../.vitepress/data/files";

const scannedClean = ARTIFACTS.filter((a) => a.scan === "clean").length;
</script>

# What the tweaks leave on your car

The tweak tools are not malicious. They do what they claim, and every route on this site depends on them. This
page is about something narrower, which no published guide answers: **what each route leaves behind on the car
once it has done its job.** It comes from reading the scripts in the packages this project holds. Where a claim
rests on someone else's report it carries a citation; where it comes from a script, it names the script.

::: info In short
- **The mp3 method** itself leaves nothing.
- **ID7**, installed from USB or over serial, leaves three root accounts with published passwords, and the
  network ports to use them.
- **The rebranding tool**, which every route ends with, switches off the unit's watchdogs.
:::

## How USB tweaks got in, before 59.00.502

On early firmware the unit accepts a small **signed diagnostic package** from a USB stick. The one used here is
genuine: `cmu_dataretrieval.up`, Johnson Controls' own data-retrieval tool, dated 2014, with their
certificates inside<SourceCite ids="C2-25,B-05" />. Beside it on the stick sits `dataRetrieval_config.txt`. Every
real diagnostic option in that file (`SCREENSHOT`, `MEMINFO`, `NVRAM_DATA`, `FLASHINFO`) is set to `no`, and one
line does the work:

```ini
CMD_LINE=sh /mnt/sd*/tweaks.sh
```

The unit checks the signature, finds it good, and runs the named script as root. **Every USB tweak of that
era got in this way**, not only ID7. Firmware **59.00.502** closed it<SourceCite ids="C2-10,B-05" />.

## What ID7 adds {#how-id7-actually-works}

ID7 is a set of scripts that a USB tweak leaves in `data_persist`, a part of the unit's storage that a firmware
update does not erase. From then on the unit does not need Mazda's door, because it has its own:

<Id7Mechanism />

- A rule in the unit's device manager, `99-run-tweaks.rules`, notices every USB stick that is plugged in.
- `run-tweak-from-usb.sh` reads the `CMD_LINE=` line from the stick **directly**. No signature is involved any
  more. Any stick with that one line runs as root, unless the owner has tied ID7 to a single stick.
- `autorun` starts again at every boot and puts back whatever a firmware update has replaced.

This is why the order matters. ID7 has to be installed **before** 59.00.502, while the first door is still open.
And it is why Mazda answered with a script that deletes ID7's files and a forced change of the
passwords<SourceCite ids="B-06,C2-14" />, both from 70.00.335 on, and not with another lock on the USB port.

**ID7 v2** is the same set of scripts with one addition, in `44-recovery-recovery`: it writes ID7's start-up
line back into the unit's own start-up scripts. That is what undoes the deletion, provided it is pasted in over
a serial console before the first restart.

## What ID7 installs {#what-id7-installs}

Everything in this table is the same in v1 and v2, byte for byte.

| What | The script | What it does |
| --- | --- | --- |
| Three root accounts | `passwd_update.autorun` | Replaces `/etc/passwd`. `cmu`, `jci` and `user` all have full rights, and their password hashes are in every copy of the package ever shared. Two of the three use a 1970s format that is trivial to break. |
| Remote login settings | `update-sshd-config-if-needed.autorun` | Replaces the settings of the unit's **own** SSH service: root login, passwords and empty passwords allowed, on ports 22, 24000 and 36000. |
| An open firewall | `jci-fw.sh` | Replaces the unit's firewall script. Those three ports are open on **every** network interface. The line that would have closed one of them on the wireless interface is there, commented out. |
| USB scripts | `99-run-tweaks.rules` | Described above. |

`start_fw_in_background` applies the new firewall once, 60 to 90 seconds after the first start that finds the old
one in place, because the unit's own firewall is loaded first.

::: warning Whether this can be reached depends on the car
Something has to be on the same network as the unit. Mazda **switched off Wi-Fi on North American
units**<SourceCite ids="B-03" />, but the MZD-AIO tweaks switch it back on, by the same account. In Europe it works.
❓ For ADR cars no source this project has read says either way.

The unit joins a Wi-Fi network that you choose; it does not broadcast one of its own, unless somebody uses the
**WIFI AP TOGGLE** button on the diagnostic screen, which opens an access point **with no
password**<SourceCite ids="B-26" />. While the unit is on a network, anyone else on that network can log in as root
with a published password. Many owners have run ID7 for years without incident. It is your decision, and you can
only make it if somebody tells you.
:::

## Removing it

ID7's own installer has an **Uninstall** button. Reading its script (`tweaks.sh`):

- **It removes** ID7's files from `data_persist` and its lines from `autorun`, so sticks no longer run and nothing
  is put back at the next start.
- **It leaves** what had already been replaced on the system: the password file, the SSH settings, the firewall
  script and the device rule. The three accounts still work after uninstalling.

Those four files belong to the operating system, which the reinstall package replaces. So uninstalling ID7 and
**then** flashing should clear them ⚠️. That is this project's reading of the scripts. Nobody has reported checking
it. After 70.00.100 is on and the rebranding is done, flashing again would mean rebranding again, without ID7.

## What the rebranding tool leaves, on every route {#what-the-rebranding-tool-leaves}

`MazdaToFiatV70AIO` changes two settings that none of its questions mention, as soon as you accept its first
message. Both are in its `tweaks.sh`:

- **The watchdogs are switched off.** They restart the interface when a program hangs. The script's own log line
  says "Permanently Disabled!". The purpose is to avoid a restart loop if a tweak misbehaves. The cost is that a hang
  no longer cures itself: hold **Nav + Mute** to restart.
- **The interface browser may run local scripts and read local files.** The tweaks need it. It is not a way in from
  outside by itself, but it removes a limit Mazda had set.

It keeps a copy of both files as they were (`sm.conf.org`, `opera.ini.org`), and nothing in the package puts them
back.

## What the mp3 method installs

Nothing. The `mzd-connect-1-root` payload<SourceCite ids="C2-23,D-25" /> is four fake MP3 files, one HTML page,
one CSS file and about five kilobytes of JavaScript. It has no accounts, no SSH settings, no firewall script and
nothing that starts by itself. It opens a terminal for one session, and after a restart there is nothing left of it.
What you then run from that terminal, the rebranding tool included, leaves what it leaves.

## Choosing between them

Read the two columns together. Neither of them is the safe one.

| | ID7 | The mp3 method |
| --- | --- | --- |
| In use since | 2017–2019<SourceCite ids="B-05,B-06" /> | 2024–2025<SourceCite ids="B-04,F-56" /> |
| Confirmed working on | every version where it can be installed at all | 70.00.100 and 74.00.324<SourceCite ids="A-13,B-04" /> |
| Thin evidence | — | ⚠️ two owners on Fiat v59<SourceCite ids="F-11,B-04" />, one each on 74.00.311<SourceCite ids="F-19" /> and 70.00.367 |
| Open report | — | ⚠️ on 70.00.335 one 124 owner opened the terminal, but the unit did not see the stick<SourceCite ids="A-13" /> |
| Needs | a USB stick, or a serial adapter and the dashboard apart | a USB stick and a USB keyboard |
| Leaves behind | three root accounts, open SSH settings, an open firewall, until removed | nothing |

<RouteComparison />

The trade is real in both directions. ID7 has years of use behind it, on many cars. What it costs is a way into
the car that stays there. The mp3 method costs nothing afterwards, but it is newer, and outside 70.00.100 and
74.00.324 it rests on one or two reports each.

This site does not choose for you. What it will not do is let you choose believing that the two differ only in
convenience, which is how every guide we found puts it.

## The file called adb

ID7 v2 ships a 220 KB program named `adb` and copies it onto the unit<SourceCite ids="C2-22" />. It is Google's
Android Debug Bridge, built for this kind of processor: it says so in its own text. No script in the package
starts it.

## What the antivirus pass actually proves

Every file this project holds was checked against VirusTotal. **{{ scannedClean }} came back clean** across
57 to 68 engines: every tweak package, both ID7 packages, the mp3 payload and every failsafe image.

There is one detection, on the PDF guide by 68wooley, by one scanner out of 65. The PDF was examined and holds nothing
active. [What it led to](/reference/changelog#august-2026) was worse than a false alarm.

::: danger What a clean scan does not mean
**{{ UNSCANNABLE.length }} of the files, firmware images and bundles of them, cannot be scanned by anyone, ever.** They run from
883 MB to 2.3 GB, and VirusTotal's analysis cap is around 650 MB — by hash, by upload and by URL alike.
For those files the only evidence available is that their hashes match the ones the community published,
which tells you the file was not modified in transit. It does not tell you anything about what is inside.

And a clean scan of a shell script means very little regardless. Antivirus engines are not looking for
"allows SSH logins with empty passwords" — that is not malware, it is a configuration choice,
and it is why the whole of this page exists. Reading the scripts is the control that actually matters
here, and it is why we did.
:::

See [obtaining firmware](/firmware/obtaining) for what the hashes do and do not establish.

---

**Related:** [the routes in practice](/procedure/rebrand) ·
[points of no return](/firmware/points-of-no-return) ·
[old guides and dead links](/security/link-safety) ·
[open questions](/reference/open-questions)
