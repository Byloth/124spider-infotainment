# 14 — The maintainer's car: notes

Journal of the decisions behind `TODOs/14-maintainer-car.md` and `design/maintainer-car.md`. Append at the end; never edit
an entry.

## 2026-12-29 — The car task is opened, backup first

- **Was:** a single line in `TODOs/99-deferred.md`, parked until the site was finished.
- **Now:** an active area (`14`), with its own design document. The site is finished, which was the condition.
- **Decided by:** the author, asking for a plan to make a complete backup of the CMU before any change.
- **Scope answered (three questions):** a full software backup (file-level `tar` plus `dd` block images), the mp3 method for
  the root shell with serial as the fallback, and the documents written now. The hardware SPI-NOR dump (the true anti-brick
  image) was not chosen for the first pass; it is kept as Phase 1b (CAR-8).
- **Why backup first, and why it is a real prerequisite:** the author's own reasons are the safety net and customization. On
  top of that, the later SSH phase cannot be designed until the backup reveals what the car's Wi-Fi does and how the stock
  `sshd` is configured (CAR-11).

## 2026-12-29 — Honesty recorded: a file backup is not a full restore (CAR-7)

- A file backup restores what is in a writable partition, over a root shell, while the unit still boots. It is **not** a
  one-click undo, not a firmware-version rollback (signed packages, downgrade floor), and the `dd` images are a reference,
  not a turnkey restore. The real anti-brick image is the SPI-NOR chip read with a programmer (CAR-8).
- **Why it matters:** the whole project refuses to overpromise a recovery. Telling the author "back it up and you can always
  go back" would be exactly that.

## 2026-12-29 — SSH added as Phase 2, the safe inverse of ID7 (CAR-9, CAR-13)

- **Added:** the author wants persistent SSH into the car, to work on it from the dev machine — key-only, with his own public
  key (CAR-13).
- **Decided:** it is a separate, later deliverable, and the *hardened remote access* module of the parked
  `design/id7-successor.md` (§6.3, open point #5). It is the first thing that will persist on the car, so it is its own phase
  and its own decision, not folded into the backup.
- **Done the safe way, against ID7's anti-pattern** (`/security/`): key-only with the author's public key, no password auth,
  no root, one port, bound to `wlan0` or — preferred — an outbound reverse tunnel so nothing listens on a public address
  (CAR-10). Reversible, and re-applied consciously after any firmware change.
- **Wi-Fi:** the research says EU units have a working Wi-Fi radio `[B-03]`, a client by default. "From anywhere" needs the
  car to dial out (reverse tunnel / mesh VPN), because a car has no fixed public address; "in the garage" is SSH on the LAN.
  Which is possible, and how reliable, is read from the Phase 1 capture before the Phase 2 design is settled (CAR-11).
- **Considered:** reusing ID7 / its v2 remote-access module directly. Rejected: that is the configuration the site documents
  as dangerous (root, empty passwords, `0.0.0.0`, three ports, self-healing). The point is to do the opposite.

## 2026-12-29 — the car is 56.00.530 EU N: USB autorun, not the mp3 method

- **Read on the car:** `56.00.530 EU N` `[MC]`. This is **below** the side-load boundary (USB tweaking removed only after
  59.00.449 / Fiat 59.00.524), so a stick can run a script as root directly.
- **Supersedes CAR-4's first form.** The "mp3 method, serial fallback" was chosen for an assumed 59.x. On 56.x the standard
  method is the signed `cmu_dataretrieval.up` autorun (`CMD_LINE=sh /mnt/sd*/tweaks.sh`), which runs our script as root and
  copies nothing to the car.
- **Why not the mp3 method here (the maintainer asked):** it exists to get code execution on *locked* builds where USB autorun
  is closed; on 56.x that door is open, and on v56 the mp3 method is untested, while the autorun is the well-evidenced
  standard. An interactive shell, if wanted, comes later via SSH (Phase 2), not the mp3 XSS.
- **Observation:** a USB keyboard and mouse both work on the original hub — one data point for the site's open question #7,
  though HID in the UI is not proof the mp3 terminal reads it. Moot for this car's backup.
- **Approach:** staged. A read-only `tools/car/probe.sh` first (measures the unit), then the backup designed on its output.


## 2026-12-29 — probe succeeded; backup designed on real data

- The USB autorun works on 56.00.530 EU; the first failure was only the trimmed 3-file stick (missing the `jci-autoupdate`
  marker). The full package triggers it.
- Measured: FAT32-only targets (no ext/exfat), the whole SPI-NOR incl. fail-safe readable in software, stock **sshd already
  listening on :36000** with the car on the home LAN. Consequences recorded against CAR-Q3 (answered), CAR-8 (NOR read in
  software), and CAR-13 (Phase 2 needs no server, only the key).
- `backup.sh` written on the probe's device map and staged. Read-only on the car. Waiting to run.


## 2026-12-30 — backup verified; Phase 2 is "our own sshd", login cmu (UID 0)

- Backup ran (no-compression version), verified 15/15 MD5 on the PC, SHA-256 recorded, stored git-ignored. The whole UI
  (`/jci`) is in `files.tar`; the fail-safe and all flash partitions are captured; so the anti-brick set and a full snapshot
  exist before any write to the car.
- `/etc/passwd` → `/config-mfg/passwd` (ro squashfs); UID-0 account is **`cmu`**. sshd's `AuthorizedKeysFile` is on the ro
  squashfs with only Mazda's factory key — so we cannot add a key to the stock sshd. Decision: **run our own sshd** (port 22)
  reading the key from data_persist, login `cmu`, key-only. **Non-persistent first** (data_persist only, no rootfs edit) to
  prove the connection before committing persistence. Answers CAR-Q7 (account = cmu).
- Note: stock sshd on `:36000` accepts Mazda's factory RSA key — a pre-existing exposure on whatever network the car joins;
  left alone (we lack their private key), to be revisited when Phase 2 is hardened.

## 2026-12-30 — Phase 2a debugging: OpenSSH-version option, then the firewall

- `PermitRootLogin prohibit-password` (OpenSSH 7+) broke sshd start on this older build → use `PermitRootLogin yes`
  (key-only is kept by `PasswordAuthentication no`).
- The real blocker to connecting was the **CMU firewall** (INPUT DROP, stock opens only :36000), not hotspot isolation
  (ARP resolved the car). Phase 2a now opens :22 with `iptables -I`. For Phase 2b (persistence) remember the CMU re-applies
  its firewall at boot (ID7 re-opened twice with a 90 s gap), so persistence must re-open the port after boot.

## 2026-12-30 — Phase 2a proven end-to-end

Working chain: open :22 in the firewall + our sshd on :22 with the unit's ECDSA host key + an ECDSA user key (the unit is
OpenSSH 5.9, which predates ed25519 and offers an ssh-rsa host key modern clients reject). Login `cmu` (UID 0 = root).
Pulled the whole `/jci` live over the hotspot (`jci-live.tar`, 5964 files, verified). Non-persistent by design. Next: Phase
2b persistence (boot hook that re-opens the firewall + restarts sshd after the CMU's own firewall re-applies at boot).

## 2026-12-30 — A new UI does not need a new middleware (CAR-12, CAR-Q8, `#14`)

- **Was:** replacing the UI meant "re-implementing or bridging" audio, tuner, Bluetooth, the camera and CAN. Written before the
  backup had been read.
- **Now:** the UI is a thin client on three JSON WebSockets, and the middleware stays. The difficulties are Rust on glibc 2.11
  and kernel 3.0, matching every detail, and a safe fallback, because a dead UI resets the board.
- **Why:** read in `/jci/gui`, `/jci/mmui` and `sm.conf` `[MC]`. Still a proposal: nothing has run on the unit.
- Also corrected: the SoC runs two cores, not four, and the browser is the Opera Devices SDK. The author remembered Opera Mini.

## 2026-12-30 — The slow start: a congestion, and a first answer that was wrong (CAR-19, `#17`–`#19`)

- **First answer, withdrawn the same evening:** "little to gain on the device", from an average CPU use of about 12% over eleven
  minutes. The average hid the first minute.
- **What changed it:** the author described the start (Bluetooth, music, contacts, pitch), and the unit's own logs show the same
  sequence.
- **Rejected as the daily cause:** the hang of `jciaudiosettings`. It is behind 82 of the 114 saved archives, but absent from
  the last 198 starts: an occasional fault.
- **Proposed:** two tests in the unit's settings before any correction, because three causes fit the evidence equally well.

## 2026-12-30 — Work on 56.00.530 for now (CAR-14)

- **Decided by:** the author: "we work on 56, for now. The update will come."
- **Considered:** waiting for 70.00.100A, which rewrites `/jci`. Its package is encrypted, so the two UIs cannot be compared in
  advance. Hence tools that take the folder of the UI as a parameter.

## 2026-12-30 — A separate, private repository (CAR-15, `#20`)

- **Decided by:** the author, on a proposal.
- **Why:** the simulator needs Mazda's images and fonts, which cannot be published, and logs that can hold personal data. This
  repository is public.

## 2026-12-30 — The CMU's files may be executed on the PC (CAR-16)

- **Was:** nothing in `downloads/` is ever executed (`CLAUDE.md`).
- **Now:** what was copied from the maintainer's own CMU may be, isolated and without a network. The firmware and tweak packages
  collected from other people stay under the old rule.
- **Decided by:** the author, for everything copied from the CMU that evening. The isolation was in the question put to them.
- **Why:** without it there is no simulator: the UI and Opera itself come from that backup.

## 2026-12-30 — SSH persistence no longer needs the root filesystem (CAR-17, `#15`)

- **Was:** persistence meant editing `start_normal_mode.sh`, the first write to the root filesystem.
- **Now, as a proposal:** a file in `data_persist/dev/bin/`, which the factory's own script already runs at boot.
- **To be proven** on the car: the hook has been read, not tried.

## 2026-12-30 — The private repository is `124spider-cmu-lab` (CAR-15, `#20`)

- **Decided by:** the author, on a proposal. Created private and empty: its first content is the design of the simulator, once
  discussed.

## 2026-12-30 — Addresses removed from the car's log

- **What:** the unit's MAC address and the local IP addresses, in five lines of `research/MAINTAINER-CAR.md` written on 29 and
  30 December and never published.
- **Why an exception to "append, don't rewrite":** this repository is public, and a MAC address identifies the car. Nothing
  technical was lost.
- **Decided by:** the author.

## 2026-12-30 — A recorder that stays in the car (CAR-20, CAR-17, `#25`)

- **Asked by:** the author: leave a stick in the car for some days and save everything, load, logs and the car's data. Every
  value, not only the ones named: what to do with them is decided later. Position included.
- **Decided with it:** the factory boot hook is used, and something of ours survives a restart for the first time. SSH
  persistence through the same hook is still a proposal, to follow once the recorder has proven it.
- **Changed from the author's idea:** not the signed package at every start, as for the probe. It starts late and adds work in
  the very minute to be measured.
- **Rejected while writing it:** the unit's own `smdb-read`, because of its shared lock. The memory is copied directly.
- **Three abrupt starts, not two,** before it turns itself off: two short trips in a row are ordinary.
- **Tried** on a virtual machine with the unit's own busybox, OpenSSL and log writer: installation, trial, power cut, no stick,
  someone else's stick, stick pulled out, full stick, clean shutdown, removal. Never yet on the car.

## 2026-12-30 — Views for experts, as an idea (CAR-21)

- **Asked by:** the author, for the future: oil temperature, turbo pressure, G forces, a game to save fuel.
- **Found:** the material for the G forces and the game is there by name; oil temperature and turbo pressure are not.

## 2026-12-30 — The recorder listens to every signal of the car (CAR-20, CAR-21, `#25`)

- **Was:** it copied the stored values, and listened to the buses for twenty seconds every ten minutes. Turbo pressure was
  written down as missing.
- **Now:** it also listens all the time to the car's own signals, `com.jci.vbs.*`, and to nothing else on the buses.
- **Why:** the author asked again whether turbo pressure was really missing. `BoostPressure` exists, but only as a signal: the
  first version would have missed almost all of them.

## 2026-12-30 — Build on Mazda's system, keep mzd-kit under watch (CAR-22, CAR-Q12, `#27`)

- **Decided by:** the author, on a proposal, after Greenlight and mzd-kit had been read in depth.
- **Why:** an identical UI comes first, and that needs MMUI, which mzd-kit removes with telephone, DAB and navigation. The
  author's telephone is an Android, and Greenlight has dropped Android Auto. On 56.00.530 it would very likely crash the unit.
- **Rejected for now:** building on mzd-kit. Its start in about 3 seconds and its current libraries remain the reasons to look
  again, when it is declared ready and has run on a 124, or when this car leaves 56.00.530.
- **Not done:** its simulator was not built or run. The permission check stopped it, and the choice did not depend on it.

## 2026-12-30 — The recorder must say what it did, also when it does nothing (CAR-20, `#25`)

- **Was:** silent when it found no stick, so five empty starts on the car could not be explained.
- **Now:** every start leaves a line in the car, the installer writes a report on the stick and starts the recorder at once, and the
  signed package stays active until the hook has been seen to work.
- **Also:** the navigation card is excluded by name, so nothing is ever written on it.

## 2026-12-30 — An ignition is not a start of the unit (CAR-20, `#25`)

- **Was:** one recording for each start; when the stick went away the recorder stopped, and only the boot hook could start it again.
- **Now:** a stick that goes away is a pause. The recorder stays, uses no memory, and begins a new recording when the stick is back.
- **Why:** the second try showed that the unit stays on between two ignitions, while the USB sockets go off. The hook does not run then.
- **Also:** the dialog's messages are short lines, because the maintainer saw them cut. A stick found read-only is made writable
  again, and what cannot be written on it is written in the car.

## 2026-12-30 — The catalogue is private, and says how far to trust it (CAR-15, `#28`)

- **Asked by:** the author, as a complete and decoded list of whatever the unit counts.
- **Where:** `124spider-cmu-lab/catalogue/`. Here only the facts that serve the car, without code and without personal data.
- **A check that was not accepted:** one agent marked 101 entries as checked all at once, with no correction. They were checked again
  from the start, and 49 needed one. Since other agents had marked whole files after reading a part, 120 random entries were
  verified independently, and the result is published with the catalogue.

## 2026-12-30 — The simulator and the native interface have their own plan (`#21`, `#22`, `#24`)

- **Was:** their tasks were here, in phase 4.
- **Now:** plan, design and journal are in the private repository. Here stay the tasks done in the car, `#23` and `#26` among them.
- **Decided by:** the author, in session.

## 2026-12-30 — A native system on mzd-kit (CAR-23)

- **Was:** a native UI on Mazda's system, mzd-kit kept under watch (CAR-22).
- **Now:** a whole system of its own, started by mzd-kit, first a replica of today's, one function at a time. It has a private repository, `124spider-os`.
- **Why:** the two main reasons of CAR-22 have fallen. The behaviour of the 38 applications is carried over from the decompiled code, so Mazda's programs are no longer needed to decide; and on 56.00.530 the start of
  mzd-kit needs one address changed, not another firmware. The author wants the whole system fast and right, not only its picture.
- **Still true:** the map is lost, there is no Android Auto for the author's telephone, and nobody reports mzd-kit on a 124.
- **Replaces:** CAR-22. It also settles CAR-12 (rework or replace) and CAR-18 (the order), which leave the design.
- **Decided by:** the author.
