# Maintainer's car — field log

The one vehicle this project can actually test on: the maintainer's **EU Abarth 124 Spider**. Everything
observed, bought, measured or done on it is recorded here, in order, so that a later session can pick up
exactly where the previous one stopped. This file is the **primary source** for anything about this car;
cite it as `[MC]`.

Rules:

- This is a log, not a guide. The site stays generic (all markets, all starting versions); nothing here
  makes it into `docs/` as a default or a prerequisite. Facts observed here may be cited as *one* data point
  (trust C until corroborated).
- Append, don't rewrite. Date every entry (YYYY-MM-DD). Mark vendor claims as claims and hardware
  observations as observations.
- Nothing in this file is verified by Claude on hardware — only the maintainer can test.

## 1. The car

| item | value | status |
|---|---|---|
| Model | Abarth 124 Spider, EU | known |
| CMU firmware version at start | **56.00.530 EU N** | read 2026-12-29 [MC] |
| Retrofit kit fitted | no | — |
| Upgrade attempted | no | — |

## 2. Hardware acquired

### 2026-08-28 — CarPlay / Android Auto USB hub, "P3" clone

- **Listing title (verbatim):** `P3 Wireless Carplay Android auto Adattatore Per Retrofit Mazda 2 3 6 CX3 CX5
  CX8 MX5 USB HUB Kit TK78669U0C 00008fz34`.
- What it is: an aftermarket clone of the Mazda hub **TK78-66-9U0C** / kit **00008FZ34**. "P3" is the seller's
  variant code (the ET-1594 family: P2.1 = wired, **P3 = wireless-capable** — see `INVENTORY.md` §6.1), not a
  Mazda part number.
- **Vendor claim (unverified):** works in **both wireless and wired mode**. The listing names **no firmware
  version** for either mode.
- Not yet unboxed, not yet fitted, not yet tested. Cable set / market variant of the kit: not yet recorded.
- Context from the research: the wireless mode is reported to need firmware ≥ 74.00.200 and to offer CarPlay only
  (no Android Auto) [E-03][E-34f][E-39] — ❓ some listings claim v70 works. Whether a P3 behaves as a plain wired hub on
  70.00.100A is exactly what the first test on this car will show.

### 2026-08-28 — the P3 hub: listing, seller claims, buyer reviews, images

- **Listing:** AliExpress item `1005010287487680`, brand **CARABC**. Combined listing, title
  "P2 Wired o P3 Wireless Carplay Android auto Adattatore Per Retrofit Mazda 2 3 6 CX3 CX5 CX8 MX5 USB HUB Kit
  TK78669U0C 00008fz34"; SKUs "P3 Wireless con strumento" / "P3 Wireless Senza Attrezzi" (with/without tools).
  Body text is bot-walled (only title + images retrievable); images archived under
  `research/archive/hardware/carabc-p3/`. Registered as [E-47]; the CARABC manual is [E-48]; the mazda3revolution
  variant threads are [E-44][E-45][E-46].
- **Seller claim, from the listing images (verbatim):** "The 2025 NEW P3 supports wireless carplay and wireless
  Android auto, while the old P3 does not support wireless Android auto or fast charging" — "2026 NEW P3":
  ✓ wireless CarPlay ✓ wireless Android Auto ✓ fast charging; "Old P3 model": ✓ wireless CarPlay ✗ wireless AA
  ✗ fast charging. Box photo shows two USB-A ports (one marked with a phone/wireless glyph) + AUX; kit = hub,
  USB cable pair, sponge tape ×2, manual, 10 tie wraps. No firmware version anywhere.
- **This reconciles the earlier contradiction:** CARABC's own manual (manuals.plus `ae/1005009269258401`) says
  "By default, only wireless CarPlay is supported. To use wired CarPlay and wired Android Auto, adjust the
  switch" — that describes the **old** P3. The "new P3" is a different revision under the same name.
- **Buyer reviews on this listing** (Italian, machine-translated on AliExpress; quoted as given):
  - 2026-05-08, "P3 Wireless con strumento": works perfectly, but *"wireless Android Auto only works after
    connecting it via cable first — not sure whether that is always the case"*.
  - 2026-04-04, "P3 Wireless Senza Attrezzi": description misleading — advertised Type-C, **arrived with USB-A**;
    hub and cables look good; *"wireless Android Auto really works"*; **touchscreen does not work** even with the
    car stopped; resolution poorer than the OEM menus; **no fast charging** despite several cables; "disappointing
    and expensive".
  - 2026-03-27, "P3 Wireless Senza Attrezzi": labelled wireless, *"worked only via cable"* after many tries;
    fiddling with the switch **broke it inside the box**.
- **Reading:** 2 of 3 buyers got wireless AA (one after an initial wired pairing, which is normal for dongle-type
  wireless AA), 1 of 3 got wired-only — consistent with old-stock units shipping under the new listing (the
  USB-A-instead-of-C complaint points the same way). Touch/resolution limits are typical of a built-in wireless
  box that renders the phone session itself. The switch is fragile.
- **What to check on arrival:** (1) port type (USB-A vs C) and any revision marking on the hub/PCB; (2) the
  switch positions and their labels — photograph before touching, move it gently once; (3) with an Android
  phone: wired first, then wireless — record whether wireless AA connects at all, and whether touch works.
  Wired mode is all the upgrade route needs; wireless AA is a bonus, not a requirement.

## 3. Observations and tests

### 2026-12-29 — the car task is opened: backup first, then SSH

- The site being finished, this becomes an active area: `TODOs/14-maintainer-car.md`, designed in
  `design/maintainer-car.md`. The decision and the reasons are in `NOTES/14-maintainer-car.md`.
- **Plan agreed:** (1) a complete *software* backup of the CMU — `tar` of `/jci`, `/mnt/data_persist`, `/etc` and the app
  trees, plus `dd` block images — obtained through a root shell from the **mp3 method**, with the serial console as the
  fallback; verified and stored off the car, hashes in this file. (2) The hardware SPI-NOR dump (the real anti-brick image)
  is kept for later, for whenever the dashboard is open. (3) Then persistent SSH (Phase 2), **key-only with the maintainer's
  own public key**, no passwords, no root — done the safe way, the opposite of ID7, and designed only after the backup shows
  what the Wi-Fi and the stock `sshd` do on this car.
- **Stated plainly to the maintainer:** a file backup restores writable files over a root shell while the unit still boots;
  it is not a one-click undo, not a version rollback, and the `dd` images are a reference, not a turnkey restore.
### 2026-12-29 — version read, and USB input works on the original hub

- **Version: `56.00.530 EU N`** (Settings → System → About → Version information). Iteration D, the Abarth EU build. It is
  **below the side-load boundary** (USB tweaking was removed only *after* 59.00.449 / Fiat 59.00.524 `[B-01]`), so the car can
  still run a script from a USB stick directly — no mp3 method, no serial, no dashboard.
- **A USB keyboard and a USB mouse both work** on the **original** hub, in the normal menus. One data point `[MC]` for the
  site's open question #7 (does the original hub enumerate USB input): here, yes — though that is HID in the UI, not proof the
  mp3-method terminal reads it. For this car it is moot: the backup uses the USB autorun, not the mp3 method.
- **Consequence for the plan (supersedes the mp3 choice, which assumed 59.x):** access is the **signed `cmu_dataretrieval.up`
  autorun** — `dataRetrieval_config.txt` carries `CMD_LINE=sh /mnt/sd*/tweaks.sh`, so a `tweaks.sh` of ours runs as root, once,
  copying nothing to the car. First a read-only **probe** (`tools/car/probe.sh`) to measure the unit, then the real backup
  designed on its output.
- **Nothing done on the car yet.** Next hands-on step: run the probe.

## 4. Open items for this car

- Read the CMU firmware version and region string (Settings → System → About) — decides the route.
- Unbox the kit: photograph the hub label and PCB, note the cable part numbers, record whether the hub carries the
  Microchip USB84604.
- First test: wired CarPlay **and** Android Auto, before any firmware change, on the stock firmware — establishes
  a baseline for the vendor claim.

### 2026-12-29 — probe ran: the CMU measured (read-only)

The signed `cmu_dataretrieval.up` autorun ran `tweaks.sh` as root — **the USB front door works on this car** (the first try
failed only because the stick was trimmed to three files; the full package, with the 1-byte `jci-autoupdate` marker, triggers
it). Output in `downloads/maintainer-car/probe-stick/CAR-PROBE/` (git-ignored). Key facts `[MC]`:

- **`MAZ_CMU-150_56.00.530` patch D, flavor `cmu150_J12F_A_EU`.** i.MX6 Quad, Linux 3.0.35 armv7l, 772 MB RAM, busybox 1.19.2.
- **Storage.** SPI-NOR ~8 MB as `/dev/mtdblock0..8` (0 bootstrap, 1 boot-select, 2/3 ibc1/ibc2, 4 nv-config, 5 config,
  6 jci-boot-diag, **7 fail-safe 7 MB**, 8 update). OS on `/dev/ffx01` ~931 MB (relfs; p1 = `/` ro). `data_persist` =
  `/dev/mmcblk0p2` ~586 MB. internal resources (TTS voices, UI assets, Gracenote — **not** the nav maps, which are on the SD card) = `/dev/mmcblk0p1` ~3.25 GB (ro). `/jci` 264 MB, `/etc` <1 MB.
- **Target filesystems: vfat/msdos/squashfs/relfs only — no ext/exfat/ntfs.** So a backup target is FAT32, 4 GiB per-file cap
  (handled with gzip + split). Whole backup ≈ 2.7 GB compressed; an 8 GB FAT32 stick is enough.
- **The fail-safe and all flash partitions are readable from software** (`/dev/mtdblock*`): the anti-brick images can be
  captured now, no CH341A needed to read them (CAR-8 — a programmer is still needed to *write* them to a dead unit).
- **Tools present:** tar, dd, gzip, nanddump, flash_erase, split, md5sum, openssl, scp, **sshd**. Missing: sha256sum (use md5
  on-car + sha256 on the PC), rsync.
- **Network / SSH — bears on Phase 2.** `wlan0 = <home LAN address>` on the home LAN (TI WL12xx Wi-Fi). **sshd (stock Mazda) is
  already listening on `0.0.0.0:36000`.** So Phase 2 installs no server: it adds the maintainer's public key and hardens the
  config. Auth is settled (key-only, his key — CAR-13).

Next: run `tools/car/backup.sh` (staged ready at `downloads/maintainer-car/backup-stick/`).

### 2026-12-30 — backup done, verified, stored; SSH facts for Phase 2

- **Backup complete and verified** (fast no-compression version). In `downloads/maintainer-car/backup-2026-12-30/`
  (git-ignored), 1.8 GB: all 9 MTD partitions incl. `nor-mtd7` = the 7 MB **fail-safe**; `ffx00`/`ffx01-os` (the OS, 909 MB);
  `data_persist` (572 MB); the eMMC boot areas; and `files.tar` (272 MB = `/jci` + `/etc` + `/mnt/data_persist`, 6238 files =
  **the whole UI**). `backup-log.txt` clean. **All 15 MD5 re-checked on the PC: match.** SHA-256 recorded in
  `SHA256SUMS-2026-12-30.txt`. The internal-resources partition (TTS/UI assets, not nav maps) was skipped — 4 GB stick.
- **Phase 2 facts, from the backup's `/etc`:**
  - `/etc/passwd` is a symlink to `/config-mfg/passwd` (read-only squashfs). The UID-0 account is **`cmu`** (home `/root`,
    shell `/bin/sh`); `sshd` runs as `cmu`. **Login as `cmu` = root.** (CAR-Q7 answered: the key goes on `cmu`.)
  - Stock `sshd` on `0.0.0.0:36000`: `PubkeyAuthentication yes`, `PasswordAuthentication no`, but
    `AuthorizedKeysFile /config-mfg/authorized_keys` — a read-only squashfs holding only **Mazda's factory RSA key**. We
    cannot add a key there. (A backup copy of it is at `jci/integration/config-mfg-bak/authorized_keys`.) The factory sshd on
    :36000 is a pre-existing Mazda exposure; we leave it alone (needs their private key).
  - **Phase 2 design (CAR-9/CAR-13):** start **our own sshd** reading `AuthorizedKeysFile` from a writable file in
    `data_persist` holding the maintainer's key; login `cmu`, key-only, no passwords. Written as `tools/car/ssh-enable.sh`,
    **non-persistent first** (writes only to data_persist, no rootfs edit, no boot hook, cleared by reboot) — to prove the
    connection before adding persistence. Staged at `downloads/maintainer-car/ssh-stick/` (the key file is git-ignored).
- **Network:** the CMU was on home Wi-Fi and is now on the phone hotspot. For SSH *sessions* use home
  Wi-Fi (hotspots usually isolate clients and NAT the car); enabling the key via USB does not depend on the network.

### 2026-12-30 — SSH: sshd starts, but the CMU firewall blocks port 22

- Phase 2a ran. First fix: the config used `PermitRootLogin prohibit-password` (OpenSSH 7+), which this older sshd
  rejected → "sshd did not start". Changed to `PermitRootLogin yes` (still key-only: `PasswordAuthentication no`). sshd then
  started, dialog "SSH READY".
- Connection to `cmu@<ip>:22` **hung** (TCP SYN unanswered). Cause confirmed from ID7's `jci-fw.sh`: the CMU firewall is
  **policy INPUT DROP**, and stock opens **only port 36000** (the factory diagnostic sshd). Port 22 is dropped. So Phase 2
  must open its port in iptables. `ssh-enable.sh` now does `iptables -I INPUT -p tcp --dport 22 -j ACCEPT` and logs
  `iptables -L` to `SSH-RESULT.txt`. (Runtime only; the stock firewall is restored on reboot — ID7 re-opened it twice at
  boot because the CMU re-applies the firewall ~100 s after boot. Persistence, Phase 2b, must account for this.)
- Network confirmed reachable device-to-device on the phone hotspot: `arp -a` resolved the car's MAC to
  its address there, so the hotspot is NOT isolating — the only blocker was the firewall.

### 2026-12-30 — SSH working end-to-end; UI pulled live

Phase 2a succeeded. The full working recipe on this car:
- **Enable (per session):** run the `ssh-stick` (signed autorun → our `tweaks.sh` = `ssh-enable.sh`). It writes the key +
  sshd_config to `data_persist/ssh`, starts **our sshd on :22** (HostKey = the unit's **ECDSA** key; `PermitRootLogin yes`
  but key-only since passwords are off), and opens **:22 in the firewall** (`iptables -I INPUT`). Non-persistent: a reboot
  restores the stock firewall and drops our sshd.
- **Connect:** `ssh -i ~/.ssh/id_ecdsa_cmu cmu@<ip> -p 22` (login `cmu` = UID 0 = root).
- **Why the key had to change:** the unit runs **OpenSSH 5.9 (2011)** — predates ed25519 (6.5) and offers an `ssh-rsa`
  host key that modern clients reject. Fix: ECDSA user key + our sshd offers its ECDSA host key.
- **Verified:** `ssh … "tar -C / -cf - jci" | pv > jci-live.tar` pulled the whole UI (5964 files, 254 MB), tar intact.
- Over the phone hotspot; the hotspot did not isolate.

Phase 1 (backup) + Phase 2a (on-demand key-only SSH) are done. Open: Phase 2b (persistence across reboots — must re-open
the firewall and restart our sshd after boot, since the CMU re-applies its firewall ~100 s after boot) and, if wanted,
from-anywhere access (reverse tunnel / Tailscale).

### 2026-12-30 — the backup read on the PC: what the UI is made of

Static reading of `files.tar`, `ffx01-os.img` and the probe output; nothing was executed, nothing was done on the car.

- **Two cores, not four.** The kernel names the board "i.MX 6Quad" but brings up **2 processors**. This corrects the
  2026-12-29 entry above. The GPU is a Vivante with OpenGL ES 2, below a Wayland compositor with the IVI shell.
- **The browser is the Opera Devices SDK 5420, Presto 2.12.362**, the engine family of desktop Opera 12. The UI's own code
  says it was developed on desktop Opera 12.10 or later.
- **The UI is a thin client.** It talks JSON over three local WebSockets: `2700` (MMUI, which decides the screens), `2800`
  (AppSDK), `2766` (DBAPI). MMUI sends six kinds of message: `transition`, `ctxtChg`, `focusStack`, `msg`, `alert`, `noGoBack`.
- **Its size:** 37 apps, 448 screens, 26 templates; dialogs and lists alone are 360 of the 448.
- **Two factory hooks on writable partitions.** `start_normal_mode.sh` runs `/data_persist/dev/bin/autorun` if it exists: the
  file carries the date of the build (2016-04-27), so the call is the factory's, and `dev/bin`, `dev/lib`, `dev/sbin` exist,
  empty. `index.html` loads `/data/integration/developer_mode_GuiConfig.js` if it exists. ⚠️ Read in the code, not tried.
- **Opera can be sent to another page** over D-Bus (`com.jci.opera_IHU_PRIMARY`, method `Navigate`). ⚠️ Not tried.
- **Supervision** (`/jci/sm/sm.conf`): 103 services, **67 of which reset the board if they die**, Opera included. 88 are pinned
  to core 0 and 15 to core 1, where Opera runs with the navigation.
- **For native code:** glibc 2.11.1, kernel 3.0.35, soft-float ABI (`/lib/ld-linux.so.3`), GCC 4.5 era.
- **Suspects for a slow UI, from the code and not measured:** screen slides animate `left` instead of a transform; every
  `info` log line builds a stack trace (1,178 calls in the code); scripts are not minified and load the first time an app
  opens; the cache of decoded images is 8 MB, and one full-screen background takes 1.5.

### 2026-12-30 — why the first minute is slow

**The maintainer's description.** At start the UI responds badly. Bluetooth reconnects, the telephone first, then the audio,
and the music starts. At about the same time the contacts synchronise in the background: the music skips, sometimes slows
down and changes pitch slightly. When all of it is over, the UI and the music work properly.

**Evidence.** 114 log archives that the unit saved by itself (`data_persist/log/saved_logs`), each covering roughly the last
minute before a fault, plus the error log of the last 198 starts. The clock starts from zero at power-on, so the times are
seconds from the start. ⚠️ The archives exist only for starts in which something failed; the part before the fault is taken
as typical. Medians:

| Seconds | What happens |
| --- | --- |
| ~23 | The UI is up |
| 25–55 | 40 of the 79 services with a recorded time become ready, 37 of them on core 0 |
| ~45–50 | Bluetooth music starts, handled by `bds`, on core 0 |
| from ~57 | Call history and contacts are downloaded |

- The unit writes about **220 log lines a second** in that window. One `top` saved during a fault shows a load of 5.21 on two
  cores, with a third of the CPU idle.
- **The change of pitch is designed.** `bds` has an adaptive resampler (`enable_asrc` in `/jci/bds/BdsAudioBufferConfig.xml`):
  with less than about 0.7 s of music buffered it plays slower until the buffer refills. The log line `buffer duration below
  LWM` appears in 77 of the 105 archives that end within 200 s. Many are simply the start of playback; 29 fall between 55 and
  60 s.
- ❓ **Why the buffer drains is not known.** Three candidates: core 0 is overloaded; contacts and music share one Bluetooth
  link; Wi-Fi and Bluetooth share one radio chip. Tasks `14 #17` and `#18` tell them apart.
- **An occasional fault, not the daily cause.** In 82 of the 114 archives the service `jciaudiosettings` stops answering at
  about 45 s, as the music takes the audio, and is killed about ten seconds later; the service manager then collects reports
  and compresses the logs, in the middle of the busy window. It is absent from the last 198 starts.
- The average hides all this: over the first 11 minutes the CPU was about 12% busy.

**The same archives record the UI's traffic:** 68,239 whole messages from MMUI to the UI (`GUIIFM_SendDataToGUI`), 1,209 cut by
the logger's limit of 1,024 bytes, none in the other direction. They can hold personal data and are never committed.

### 2026-12-30 — the car's data inside the unit, and the consumption chart explained

Still from the backup: read, and run on the PC in a virtual machine without a network.

- **The unit's own programs can be recovered from `ffx01-os.img`.** Its files are stored in one piece: 1,876 whole ARM binaries
  were found, among them busybox 1.19.2, glibc 2.11.1, OpenSSL 1.0.0e and the D-Bus tools. They run in an emulator.
- **The car's data are in shared memory**, `/dev/shm/smdb_*`: 21 databases, 771 values as the factory files define them. Which of
  them are filled in on this car is not known. Among the names: speed, engine speed, gear, pedals, steering, accelerations, yaw,
  coolant and intake temperature, fuel, latitude and longitude. **Not among them:** oil temperature and turbo pressure.
- **The factory's reader `smdb-read` takes a lock shared by the services** (`sem_wait` on a named semaphore). If it is killed
  while it holds it, they wait for ever. Our scripts must not use it.

**The maintainer's report:** in the consumption view, the lower chart always shows four bars; the newest follows the current
average, the other three never change. A fault was suspected.

**It is very likely not a fault.** The chart is titled *Media consumi (storico)*, and in the code it is the average **at each
reset**: a bar is added only when the average is reset (*Resetta media*, or with Trip A if *Sincronizza la media con il Trip A*
is on). In a start of the car the unit sent the UI three past values, 16.1, 10.2 and 8.4 l/100 km, and a current average of
7.2: three resets in the life of the car, and four bars. To confirm: reset the average once and look for a fifth bar.

### 2026-12-30 — turbo pressure: a correction

The entry above says that turbo pressure is not among the car's data. That is true of the stored values only.

- **What the car's network brings also travels as signals** on the unit's two message buses: 553 of them, on twelve interfaces
  `com.jci.vbs.*`, declared inside `/jci/vbs/modules/`.
- **`BoostPressure` is one of them**, from the engine's computer, in the message the unit calls `PCM_Warning_Status`. The unit
  receives it as a number of one byte and declares a `uint16` signal for it. ⚠️ It never sends that signal: see the second drive below.
- ❓ **It may still not be a pressure.** Some warnings are numbers too (`OilPressureWarning` only takes 0 and 1), nothing in the
  UI shows it, and none of the saved logs mentions it.
- **Oil temperature is in neither place.** For the oil there are only the low pressure warning, the level and the change interval.

### 2026-12-30 — what others have built for this unit

Read as text, nothing installed or run. All of it is made for Mazda's **74.00.324** family, not for 56.00.530, and nobody reports
trying it on a 124: ⚠️ every line is the claim of its author about another car.

| Project | What it does | What it gives us |
| --- | --- | --- |
| [Miatafy Meters](https://miatafy.com/meters/), commercial | Gauges on the factory screen, **boost and manifold pressure** included; an estimated oil temperature through an OBD adapter | The turbo pressure can reach the screen on an MX-5 ND. The source of the value is not published |
| [mazda-cmu-tune](https://github.com/junoh-moon/mazda-cmu-tune), MIT | Turns off 14 services, profiles the start, gauges | Scales, rates and the paths of the values; a worked example for `#19` |
| [MiatOff](https://github.com/CeyssensHelder/MiatOff), GPL-3.0 | Gauges, lap timer, fewer services | Has a profile for the 124, untried. No boost |
| [nd-gauges](https://github.com/gabrik/nd-gauges), GPL-3.0 | Gauges over the UI | Names and guessed scales of the signals |
| [Greenlight](https://github.com/aeharding/greenlight) with [mzd-kit](https://github.com/aeharding/mzd-kit), GPL-3.0 | Replaces the whole system: new Linux, a UI in Rust at 60 frames a second, a simulator of the unit | The closest thing to our goal. Its author says it is not ready for public testing, and the 124 is not mentioned |

- **The lock of the car's data is a real danger.** mazda-cmu-tune reports a unit that restarted by itself on the road; the suspect is
  a `smdb-read` killed while it held the lock. MiatOff gives the same warning. The recorder uses neither.
- **Listening to `com.jci.vbs.*` with `dbus-monitor` works on a real car**, at about 10 readings a second, which is also the most
  the unit receives (MiatOff, mazda-cmu-tune).
- **Turbo pressure has a second way in.** mazda-cmu-tune finds the intake manifold pressure in the network message `0x0FD`, passed
  on to the unit, but has not found it among the signals or the stored values. ❓ If a 124 sends it only there, the recorder
  does not see it.
- **Oil temperature** is not on the network of the MX-5, according to the same project. For the 124, Ameridan's page on
  [OBD-II](https://21stcenturyfiat124spider.wordpress.com/2016/11/18/obd2/) lists a *VVT Oil Temperature* among the values of
  Torque's Fiat plugin. ⚠️ Read through a summary of the page, not word for word.
- **Scales reported for the MX-5**, to be checked here: speed raw / 100 km/h; engine speed raw × 2; accelerator 0.1 % a step;
  coolant raw − 40 °C; brake raw × 0.328 − 50 bar. The gear is always 0 on their manual car.
- On the 124, a reader of Ameridan's blog proposed a turbo display in July 2017 and was told that the refresh was too slow. No
  finished tweak of that kind was found for the 124.

### 2026-12-30 — Greenlight and mzd-kit, read in depth

Read at commits `5e737fe` (Greenlight) and `3839c09` (mzd-kit). **Read only: nothing was built or run.** ⚠️ Performance and
safety figures are the author's, on their own unit.

**What it is.** mzd-kit replaces the whole system, not the UI: its own boot program, Linux 7, one service that talks to the car, and a
documented interface on which anyone can write an interface in any language. Greenlight is the one its author writes, in Rust.

**State.** Begun on 5 December 2026, one author, about 450,000 lines of Rust, several releases a week, 1,579 marked tests. Both
projects say they are not ready for public testing. Of 48 capabilities, 22 are marked as verified on a car, 6 on a bench, 17
only in the simulator. The car is a 2016 Mazda3; a 2018 Mazda6 (EU, 70.00.367) ran it from a USB stick.

**On this car's unit, checked on the backup:**

| Check | Result |
| --- | --- |
| Boot chip, by SHA-256 (`mtd0`, `mtd2`, `mtd3`) | ✅ Identical to one they accept: IBS 1.68.10 / IBC 1.68.17, first seen on 70.00.367 EU |
| Kernel | ❌ Not the one they expect. Three of the four addresses that could be checked match; `printk` is at `0x80352d40`, and they know only those of 70.00.367 and 74.00.324 |
| Refusal of an unknown firmware | ❌ None found: the version is written to a log, then the address of 74 is used. **On 56.00.530 a trial would very likely crash the unit** |
| The 124 | ❓ Not named anywhere |

**What is promised:** a first image about 3 seconds after power-on, where Mazda's takes about 23; 60 frames a second; wireless
CarPlay without the hub; the factory system kept beside it.

**What was not found in it:** telephone calls and contacts without CarPlay, DAB, Mazda's navigation, any language but English.
Android Auto was dropped. Turbo pressure is not decoded: the byte our firmware calls `BoostPressure` (message `0x0106`) is listed
among those ignored.

**What it touches.** *Try* boots from USB, but it first needs a small change to a start script of the factory system. *Install*
shrinks a partition, adds two, and rewrites the first sector of the partition that starts Linux. The boot chip is never written.

**Its simulator** (`mzd-vm`) imitates its own interface to the car, not Mazda's three WebSockets: it cannot run Mazda's UI.

**Useful to us in any case:** `docs/VIP_SPI_MAP.md`, a map of 310 messages between the car and the unit; the measured limits of
this GPU; the log of failed experiments. The licence is GPL-3.0-or-later, the libraries included.

### 2026-12-30 — the recorder, first try on the car: installed, but nothing recorded

- **Observed by the maintainer:** the installer said INSTALLED. Then five starts, with some time between them and the stick always in:
  the stick's light never blinked, and `CAR-RECORDER` stayed empty, without even the note of the trial start.
- **Explained by the next entry**, except the missing note of the trial start ❓.
- **Known from the backup:** the factory script that calls the hook runs at every start. Sticks are mounted by the USB music service,
  ready at about 32 s, not by Linux. The navigation card takes the name `sda1`, so the stick should be `sdb1`.

### 2026-12-30 — the recorder, second try: two drives recorded, and the unit does not start at every ignition

- **The factory hook works.** It started the first version of the recorder 7 s after the unit's own start.
- **The unit does not restart at every ignition.** Between the maintainer's two ignitions its clock never stopped: the USB sockets lost
  their power at 350.8 s and had it back at 545 s, with the unit on all the time. How long it stays on is not known ❓.
- **So the first try is explained:** from the installation to the second try the unit had really started only twice. The first of
  the two was the trial, which records nothing by design; the second is the one of this entry.
- **The missing note** ❓: the maintainer confirms that the folder was empty after the first try. The trial ended between 120 and 180 s
  after the start; without a stick it would have waited until 180 s. So it probably found the stick and could not write on it.
  A stick mounted read-only after the USB power cut would explain it: not verified. It was not the navigation
  service, which mounts only the unit's own card reader (`isExpectedNaviDevice`, `0424:4040`).
- **Two recordings:** 335 s and 342 s, no damaged block, 7 to 10 % of one core. A stick put in is mounted about 9 s after the
  kernel sees it.
- **The turbo pressure is not on the buses.** `BoostPressure` never came in either drive, with the accelerator fully down several times.
  Coming live, up to ten times a second: speed, engine speed, accelerator, steering angle, lateral and longitudinal
  acceleration, fuel pulses. The coolant temperature comes too, more slowly (raw 95 when cold, 118 to 121 when warm).
- **The busy start, measured once:** core 0 at 95 to 100 % from 19 s to about 104 s, core 1 at 6 to 30 % meanwhile; then about
  40 % and 3 %. ⚠️ One start only, and from 58 s on the stick and its package were part of the load.
- **The unit's dialog** shows at most 5 lines, separated by a literal `\n`, and cuts each at 63 letters (`jci-dialog`, `parse_lines`).

### 2026-12-30 — every element of the unit explained: the catalogue

- **What it is:** 9,268 elements, one by one: services, bus methods and signals, values, car messages, settings, screens, alerts, programs,
  files. It is in the private repository, `124spider-cmu-lab/catalogue/`, because it describes Mazda's programs in detail.
- **How far to trust it:** read in the code and in 114 saved logs, tried on nothing. Of 120 entries drawn at random, 109 were right,
  10 had a wrong detail, 1 was wrong. The mistakes found were corrected wherever they repeated.
- **The Bluetooth service of this car ends itself on an internal check**, in 19 of the 114 logs (`l2cap_e.c:1705`, `l2cap_e.c:4153`,
  `avdevice.c:702`). It is started again, and in the cases with a time Bluetooth was away for 12 to 19 s. ⚠️ The unit saves many of these
  logs when something goes wrong, so this is not how often it happens. Neither of the two recorded drives has it.
- **The logs of the unit hold secrets in clear:** the chassis number, the Bluetooth pairing keys, and any Wi-Fi password typed on the
  screen. **Never share a saved log as it is.**
- **`BoostPressure` stops inside the unit:** the function that would send it exists, and nothing calls it.

### 2026-12-30 — the P3 hub, seen: sold as wireless only

Seven photos of the hub and its box (`downloads/maintainer-car/hub-photos-2026-12-30/`, not published). It is not fitted.

- **Label on the box (verbatim):** "MZD-USB-A-Wireless. Function: Wireless Carplay, Wireless Android auto. Connection method: Use your
  mobile phone's Bluetooth connection. Bluetooth name: smart box-****. Please do not enter the password to connect Wifi". Below,
  "UNIT, AU", "TK78-66-9U0C", "Made in China", "SUITABLE FOR MAZDA". **Neither wired CarPlay nor wired Android Auto is named.**
- **The hub:** two USB-A ports, the upper one marked with a telephone and radio waves, SD slot, AUX. It looks like the hub in the
  listing's picture, the one described as the "new P3".
- **No switch is visible** on any side, and no sticker that could hide one. A small window in the case shows only the circuit board.
  ❓ It could be inside.
- ❓ **So wired use is unknown, and not promised.** One owner's table has a close relative, P3B, with wireless Android Auto and
  *no wired* Android Auto [E-45]. The earlier note "both wireless and wired mode" was the seller's claim, not the label's.

### 2026-12-30 — the jump into another Linux, checked on this car's kernel

Read from the backup on the PC, nothing run. It completes the entry *Greenlight and mzd-kit, read in depth*.

- mzd-kit leaves Mazda's Linux through nine functions of its kernel, at fixed addresses. **On 56.00.530 eight are at the addresses it expects**; only `printk`, which writes messages, is elsewhere (`0x80352d40`). Three were
  confirmed by the kernel's own table of names, five by reading their instructions.
- So the crash foreseen in that entry has one cause, and it can be corrected. ⚠️ That the rest works on this car is not known.
- **Two cores is what the hardware has.** mzd-kit's author says the same of theirs: a four-core chip with two turned off by fuses.

### 2026-12-31 — the reset by hand works

**Back, Nav and Mute held together for 10 to 15 seconds restart the unit.** Tried by the maintainer, with Mazda's system running. mzd-kit's
guide gives it as Mazda's own reset, with 10 seconds.

- ❓ Who does it is not known. mzd-kit calls it a reset of the hardware, good also with the screen stuck. In the programs of this car we
  found three other secret combinations of buttons, and not this one.

### 2027-01-01 — the board is of the older kind, and holds the Apple chip

Read in the recordings of this car, beside the programs of 74.00.324.

- **The GPS receiver is an `STA8088`** (`Read GPS FW version is: STA8088.005a`). Mazda's 74 tells two kinds of board apart, and this
  receiver goes with the older one. So Mazda's own wireless CarPlay would not start here, not even on 74
  (`FIRMWARE-MATRIX` §1).
- **The Apple authentication chip is inside the unit, and not in the hub:** the kernel finds it at each start (`i2css`, bus 2, address
  `0x10`, reset on GPIO 16).
- `cprxd`, a free receiver of wireless CarPlay made by the author of Greenlight, looks for that chip at exactly those places. ⚠️ Nobody has
  tried it on a 124.
- **No hub is needed for CarPlay without a cable** in the native system.
