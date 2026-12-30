# The maintainer's car: backup, then remote access

> **Status:** v0.2, 2026-12-30, written with the author; to be reviewed.
> **Scope:** the work on the maintainer's own EU Abarth 124 Spider, now that the site is finished — first a complete
> backup of the CMU, then persistent SSH access, and later customization.
> **Depends on:** [vision](vision.md) (VIS-4: nothing here becomes a site default), [data](data.md) (the hashing and
> archiving discipline), and for the remote-access part [the ID7 successor](id7-successor.md).

Every statement carries one of three markers: **[Decided]**, agreed with the author and open to be reopened explicitly;
**[Proposal]**, put forward by this document; **[Open]**, a known question without an answer, listed again at the end.

## 1. What this is, and what it is not

**[Decided]** **This is a field programme on one real car, not part of the site** (CAR-1). The site stays generic for every
market and every starting version (VIS-4). Anything learned here is logged in `research/MAINTAINER-CAR.md`, cited as `[MC]`,
and reaches `docs/` only as one data point among others, never as a default. Claude cannot touch the car: every hands-on
step is the author's.

**[Decided]** **The order is backup, then remote access, then customization** (CAR-2). Each phase is a prerequisite of the
next, technically and not just prudentially (see §5).

The two end goals the author has named, recorded so the backup serves them:

- **Safety net.** After changing something — branding, the UI — be able to put it back.
- **Customization**, up to the far end: studying whether the Opera-based UI could be replaced by a native application. The
  backup must capture enough to *judge* that, without committing to it ([§6](#6-the-customization-horizon)).

## 2. The machine (from the research)

**[Decided]** Established facts, so the plan rests on them (CAR-3):

- **SoC and OS:** i.MX6 with **two** Cortex-A9 cores running, 772 MB of RAM, Linux 3.0.35, armv7l, glibc 2.11.1, soft-float
  ABI. A Vivante GPU with OpenGL ES 2, below a Wayland compositor `[MC]`.
- **The UI:** JavaScript in the **Opera Devices SDK** (Presto 2.12.362, the engine family of desktop Opera 12). It is a thin
  client: a C++ process, MMUI, decides the screens, and the two talk JSON over local WebSockets `[F-62][MC]`.
- **Supervision:** a service manager pins almost every service to core 0 and Opera to core 1. 67 of its 103 services, Opera
  included, **reset the board if they die** `[MC]`.
- **Two factory hooks on writable partitions:** a script run at boot (`/data_persist/dev/bin/autorun`) and a script loaded by the
  UI (`/data/integration/developer_mode_GuiConfig.js`). Read in the code, not tried `[MC]`.
- **Storage:** the OS on eMMC/NAND (~5 GB); an **8 MB SPI-NOR** (`MX25L6445E` on EU units) holding the failsafe image and
  the boot-select byte `[F-19][F-62]`.
- **Writable persistence:** `/mnt/data_persist` survives firmware updates; `/jci` (the UI and its assets) is writable but is
  overwritten by a firmware update; `/config-mfg` is a SquashFS on raw MTD `[PROCEDURE-DRAFT §4b]`.
- **Network:** a Wi-Fi radio, **disabled by Mazda on NA, working on EU** `[B-03]`. By default the unit joins a network as a
  client; it only broadcasts an AP (open, no password) through the test screen or an ID7 module. The unit has its own
  `sshd`, hardened by Mazda from 59.00.502 on (root password changed, password auth off) `[C2-10][PROCEDURE-DRAFT §4b]`.
- **Serial:** pins 2S (CMU transmit → adapter RX), 2T, GND on the housing screw `[F-51][F-62]`.

~~**CAR-Q1 — the exact firmware version**~~ → **answered 2026-12-29:** `56.00.530 EU N` `[MC]`. Below the side-load boundary; USB autorun open (CAR-4).

## 3. Access: how to get a root shell

**[Decided]** **The car is 56.00.530 EU N, so the backup rides the open USB autorun** (CAR-4). This build is below the
side-load boundary (USB tweaking was removed only after 59.00.449 / Fiat 59.00.524 `[B-01][MC]`), so the signed
`cmu_dataretrieval.up` package runs a `tweaks.sh` of ours as root straight from a USB stick — no mp3 method, no serial, no
dashboard, and it copies nothing to the car. The mp3 method (CAR-4 as first written, for an assumed 59.x) is set aside: it
exists for *locked* builds, and on v56 it is untested, while the USB autorun is the standard, well-evidenced method here. A
root shell for the rare interactive need is left to Phase 2 over SSH.

**[Decided]** **The backup is read-only on the car** (CAR-5). Phase 1 reads and copies out; it changes nothing. The first
thing that writes to the car is Phase 2, consciously.

## 4. Phase 1 — the complete software backup

**[Proposal]** The backup has four parts, smallest first (CAR-6):

1. **System facts**, captured to text: `uname -a`, `cat /proc/cpuinfo /proc/meminfo /proc/mtd /proc/partitions
   /proc/filesystems`, `mount`, `df -h`, `lsmod`, `ps`, `ls -laR /jci`, `versions.ini`, the init scripts in `/jci/scripts`,
   and the JCI service/config tree. **Plus the whole network and SSH state** (`ifconfig -a`, `iwconfig`,
   `/etc/wpa_supplicant*`, the network init scripts, `/etc/ssh/sshd_config`, what is listening) — this is what makes
   [Phase 2](#5-phase-2-persistent-ssh) designable.
2. **File-level backup:** `tar` preserving permissions, owners and symlinks, of `/jci`, `/mnt/data_persist`, `/etc`, and the
   application and config trees. This is "files, apps, settings — everything" at file level, and what a later restore copies
   back.
3. **Block images:** `dd` of the eMMC partitions and read-only copies of the MTD partitions. A complete reference.
4. **Verify and store:** pull everything off, hash it (SHA-256), and **prove it** — re-extract the tar and read an image on
   the PC. Store under `downloads/maintainer-car/<date>/` (git-ignored, like all of `downloads/`), with the manifest and
   hashes recorded in `MAINTAINER-CAR.md`. The bytes are never committed.

**[Decided]** **A file backup is not a full restore, and the documents must say so** (CAR-7). It buys: file-level restore of
anything in a writable partition (branding, config, the UI), *while the unit still boots enough to give a shell*; and a
reference image. It does **not** buy a one-click undo (restoring needs the same root access again), nor a firmware-version
rollback (signed packages, downgrade floor), nor a turnkey restore from the `dd` images (writing eMMC back needs the
bootloader or a programmer).

**[Decided]** **The fail-safe and all flash partitions are read in software, in the backup** (CAR-8). The probe showed the
whole SPI-NOR is ~8 MB readable from `/dev/mtdblock0..8`, so `backup.sh` captures them as files `[MC]` — no programmer to
*read* them. A CH341A is still needed only to *write* an image back to a unit that will not boot; the dashboard-open bench
dump is therefore no longer a separate phase, just a known recovery route if it is ever needed.

~~**CAR-Q3 — the storage target.**~~ → **answered (probe):** the kernel mounts only vfat/msdos/squashfs/relfs — **no ext/exfat/
ntfs**, so the target is FAT32 with the 4 GiB per-file cap. `backup.sh` gzips every image and splits the one large maps
partition; the whole backup is ≈2.7 GB compressed, so an 8 GB FAT32 stick holds it `[MC]`.

~~**CAR-Q4 — does a USB keyboard enumerate on the original hub?**~~ → **moot/answered:** a keyboard and mouse both work on the original hub `[MC]`, but the backup uses the USB autorun, not the mp3 method, so it does not depend on this.

## 5. Phase 2 — persistent SSH

**[Decided]** **Remote SSH is a separate, later deliverable, designed the safe inverse of ID7** (CAR-9). It is the
*hardened remote access* module of [the ID7 successor](id7-successor.md) (§6.3, open point #5). The safe shape, against the
anti-pattern the site's `/security/` section documents:

- **[Decided]** key-only authentication with the author's own public key, no password authentication, no empty passwords;
  login as **`cmu`** (UID 0 on this unit). The stock sshd (`:36000`) reads keys from a **read-only squashfs**
  (`/config-mfg/authorized_keys`, Mazda's factory key), so we cannot add a key there: Phase 2 runs **our own sshd** on port 22
  reading `AuthorizedKeysFile` from a writable file in `data_persist` with the author's key (`tools/car/ssh-enable.sh`).
  Non-persistent first — writes only to data_persist, no rootfs edit, cleared by reboot — then persistence once proven
  (CAR-13);
- **[Proposal]** persistence through the factory boot hook in `data_persist` (§2): one file, no edit to the root filesystem,
  undone by deleting it (CAR-17);
- one port, bound to `wlan0` or to localhost behind a tunnel — never `0.0.0.0` on every interface;
- **[Proposal]** an **outbound** reverse tunnel to a VPS the author controls (`autossh`), or a mesh VPN (Tailscale, if it
  runs on this armv7 / old-glibc system), so nothing listens on a public address (CAR-10);
- reversible: a clean uninstall, and re-applied consciously after any firmware change (`data_persist` survives, but the
  decision should not be silent).

**[Decided]** **Phase 2 cannot be finalized before Phase 1** (CAR-11): its design depends on what the Wi-Fi actually does on
this car (client or AP, radio on, reliable) and on the stock `sshd` configuration — which Phase 1 part 1 captures.

**[Open]** The decisions to settle once that data exists: **CAR-Q5** garage-only (join home Wi-Fi, SSH on the LAN) versus
from-anywhere (reverse tunnel / VPN); **CAR-Q6** the transport (reverse tunnel to a VPS, Tailscale, or AP mode); **CAR-Q7**
the account is **`cmu`** (UID 0 = root on this unit — CAR-Q7 answered). Authentication settled: key-only, the author's public key (CAR-13).

## 6. The customization horizon

**[Proposal]** Two directions, both served by the backup, neither decided (CAR-12): **rework the existing UI**, or **replace it
with a native application** written in Rust, first identical to today's and only then redesigned.

- **Rework.** The UI is in `/jci`, and the branding tool already edits it. Bounded, and reversible from the backup.
- **Replace.** The middleware stays as it is: a new UI has to speak the three WebSocket protocols and draw 26 templates, not
  reimplement audio, Bluetooth or CAN. What is hard is elsewhere: building Rust for glibc 2.11 and kernel 3.0, both older than
  its supported minimum; matching every detail; and falling back to Opera when the new application fails, because a dead UI
  resets the board. The reversing camera seems to be drawn outside Opera: to be verified before anything is replaced, since it
  is a safety function.

**[Decided]** **The work is done on 56.00.530, for now** (CAR-14). The update to 70.00.100A comes later and rewrites `/jci`, so
the tools take the folder of the UI as a parameter and assume no version.

**[Decided]** **The simulator and any new UI live in a separate, private repository**, `124spider-cmu-lab` (CAR-15). They need
Mazda's images and fonts, and logs that can hold personal data; this repository is public.

**[Decided]** **What was copied from this car's CMU may be executed on the PC** (CAR-16), in isolation and without a network.
It covers the backup in `downloads/maintainer-car/` and nothing else in `downloads/`.

**[Proposal]** **The order: measure, simulate, rework, then try native** (CAR-18).

1. **Measure** on the car, and record the traffic in both directions.
2. **Simulate.** The real UI in desktop Opera 12, against a server of ours that plays MMUI, AppSDK and DBAPI and simulates the
   knob, the buttons and the car's data. The unit's saved logs already give the messages of more than a hundred starts.
   Emulating the speed of the unit faithfully is not realistic, above all for the GPU: the simulator applies costs measured on
   the car and marks the screens at risk, without promising a frame rate.
3. **Rework** the current UI where the measurements say so, and try it on the car through `Navigate`, without touching `/jci`.
4. **Try native**: a minimal Rust program on the unit, then dialogs and lists, then the rest.

### 6.1 The slow first minute

The unit is not slow on average: it is congested between about 25 and 65 seconds after power-on, when the services still
starting, the Bluetooth music and the download of the contacts compete `[MC]`.

**[Proposal]** **Find the cause before the cure** (CAR-19). Two tests in the unit's own settings (`TODOs/14` `#17`, `#18`)
separate the contacts, the radio and the CPU. If it is the CPU, the first correction to try is to let the Bluetooth service use
both cores, from the boot hook: no system file changes, and deleting the file undoes it. Fewer log lines and a later start for
unused services come after, one at a time.

### 6.2 The recorder

**[Decided]** **A recorder stays in the car and saves everything the unit knows, position included** (CAR-20): load, logs, the
car's data, every signal that comes from the car's network. What to do with each value is decided later, on the recordings. It is the first
thing of ours that survives a restart.

- It uses the factory boot hook, not the signed package, which starts late and adds work in the minute to be measured.
- It works only with its own stick in, at the lowest priority, and shows nothing on the screen.
- **It never takes the lock of the car's data.** The unit's own `smdb-read` does; a reader stopped halfway would leave every
  service waiting, and the board would reset. The shared memory is copied without it.
- Recordings are encrypted for the author's PC: they hold calls, contacts and places, and the stick stays in the car.
- The first start after the installation only proves the hook, and three abrupt starts in a row turn it off.
- **An ignition is not always a start of the unit:** it can stay on while the USB sockets go off. The recorder waits for the
  stick, and begins a new recording when it is back.

### 6.3 What a new UI could show

**[Proposal]** Ideas of the author, to be weighed when the recordings say which values are real on a 124 (CAR-21): views for
experts, a graph of the G forces for the track, a playful view that rewards saving fuel.

- **In the unit's data, by name:** speed, engine speed, gear, accelerator, brake pressure, steering angle, lateral and
  longitudinal acceleration, yaw, coolant and intake air temperature, engine load, fuel, position.
- ❓ **Turbo pressure, perhaps, with work.** The engine's computer sends the unit a number named `BoostPressure` (message `0x106`),
  but the unit drops it: in two recorded drives it never came as a signal. It has to be read where the message leaves
  `vim_app` (`#26`). Its scale on a 124 is unknown.
- **Oil temperature is nowhere** in the unit: not among the values, not among the 553 signals. It would need an adapter on the
  diagnostic socket. A plugin for Fiat engines lists a *VVT oil temperature* there: to be verified on this car.

### 6.4 On what a native UI would be built

| | On Mazda's system | On mzd-kit |
| --- | --- | --- |
| What we write | The screens. MMUI goes on deciding, and telephone, DAB, navigation and languages stay | The screens and everything behind them that its interface does not cover |
| An identical UI first | Possible: same messages, same states | Not in practice: MMUI is gone |
| Start | Mazda's, about 23 s | About 3 s, by its author's measure |
| Building Rust | Hard: glibc 2.11, kernel 3.0 | Easy: current versions |
| Risk | An application that can be removed | A second system beside the first, with new partitions |
| Today, on this car | To be proven (`#24`) | Does not start on 56.00.530; never reported on a 124 |

**[Decided]** **Mazda's system now, mzd-kit kept under watch** (CAR-22). The author asked for an identical UI first, and that needs
MMUI. The drawing code is kept apart from what feeds it, so the same screens could move to mzd-kit later. It is looked at again
when it is declared ready and has run on a 124, or when this car leaves 56.00.530. Its simulator cannot run Mazda's UI, so ours
is still needed. The author's telephone is an Android, and Greenlight has dropped Android Auto. If its code is used, what we distribute with it takes its licence, GPL-3.0-or-later.

**[Open]** **CAR-Q8 — is the native application worth building?** The structure allows it. The answer waits for a minimal Rust
program that runs on the unit and draws through Wayland.

## 7. Decisions

| Id | Decision | Section |
| --- | --- | --- |
| CAR-1 | A field programme on one car, never a site default | §1 |
| CAR-2 | Backup, then remote access, then customization | §1 |
| CAR-3 | The established facts about the machine | §2 |
| CAR-4 | 56.00.530: the backup rides the open USB autorun (not mp3/serial) | §3 |
| CAR-5 | The backup is read-only on the car | §3 |
| CAR-6 | The backup's four parts | §4 |
| CAR-7 | A file backup is not a full restore, and says so | §4 |
| CAR-8 | The NOR chip dump is the real anti-brick image, deferred to Phase 1b | §4 |
| CAR-9 | Remote SSH is a separate, later module, the safe inverse of ID7 | §5 |
| CAR-10 | Prefer an outbound tunnel over a listening service | §5 |
| CAR-11 | Phase 2 cannot be finalized before Phase 1 | §5 |
| CAR-12 | The backup serves both customization directions; neither is decided | §6 |
| CAR-13 | SSH is key-only, the author's public key, no passwords, no root | §5 |
| CAR-14 | The work is done on 56.00.530 for now; the tools assume no version | §6 |
| CAR-15 | The simulator and any new UI live in the private repository `124spider-cmu-lab` | §6 |
| CAR-16 | What was copied from this CMU may be executed on the PC, isolated | §6 |
| CAR-17 | *Proposal:* SSH persistence through the factory boot hook | §5 |
| CAR-18 | *Proposal:* measure, simulate, rework, then try native | §6 |
| CAR-19 | *Proposal:* two tests before any correction of the slow start | §6.1 |
| CAR-20 | A recorder stays in the car and saves everything, position included | §6.2 |
| CAR-21 | *Proposal:* views for experts, G forces, saving fuel as a game | §6.3 |
| CAR-22 | A native UI on Mazda's system first, mzd-kit kept under watch | §6.4 |

## 8. Open questions

- ~~CAR-Q1~~ Firmware version: 56.00.530 EU N (answered).
- **CAR-Q2** Whether to do the NOR dump in the same session as serial access or Phase 2.
- **CAR-Q3** The storage target for images larger than 4 GB.
- ~~CAR-Q4~~ Keyboard on the original hub: works; moot for the USB-autorun backup.
- **CAR-Q5** Garage-only versus from-anywhere SSH.
- **CAR-Q6** The remote transport: reverse tunnel, mesh VPN, or AP.
- **CAR-Q7** The SSH account and key management.
- **CAR-Q8** Whether the native application is worth building.
- **CAR-Q9** Why the music buffer drains during the first minute: CPU, contacts or radio.
- **CAR-Q10** Whether `tools/car/` moves to the private repository.
- ~~CAR-Q12~~ On what the native UI is built: Mazda's system (CAR-22).
- **CAR-Q11** Whether to buy a used CMU for the bench: real performance, and a unit that can be broken.
