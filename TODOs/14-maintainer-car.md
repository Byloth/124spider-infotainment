# 14 — The maintainer's car

The field work on the maintainer's own EU Abarth 124 Spider, begun once the site was finished. Design:
[`design/maintainer-car.md`](../design/maintainer-car.md). Log of what actually happens on the car:
`research/MAINTAINER-CAR.md` (cited `[MC]`). Nothing here is a site default (CAR-1), and nothing here can be done by
Claude — every hands-on step is the author's.

Goal of the milestone in progress (**C1 · Backup**): a complete, verified software backup of the CMU exists off the car,
and the project knows the car's firmware version and network state.

## Phase 0 — without any access

- [x] **#1** Read the firmware version and region. **`56.00.530 EU N`** — below the side-load boundary, USB autorun open.
      Recorded in `MAINTAINER-CAR.md` `[MC]`.
- [x] **#2** Settings photographed (do before the flash day). Photograph every settings screen: radio presets, sound, equaliser, Bluetooth name, Gracenote version. These are
      reset by any flash and there is no tool to save them.
- [ ] **#3** (do at the flash stage) Image the navigation SD card on the PC (`dd` / Win32DiskImager), hash the image. VIN-locked, but worth holding.
- [x] **#4** USB keyboard **and** mouse work on the original hub `[MC]`. Moot for the backup: 56.x uses the USB autorun, not
      the mp3 method. One data point for the site's open question #7.

## Phase 1 — the complete software backup (C1)

Access: the open USB autorun of 56.x — the signed `cmu_dataretrieval.up` runs our script as root (CAR-4). Read-only on the car (CAR-5). Staged: probe first (#5), then the backup (#6–#11) designed on the probe output.

- [x] **#5** Probe run (`tools/car/probe.sh`). The USB autorun works; the unit is measured. Findings in `MAINTAINER-CAR.md`
      and `CAR-PROBE/`. Target is FAT32-only; the flash/fail-safe are software-readable; stock sshd is already on `:36000`.
- [x] **#6** System + network + SSH facts captured by the probe.
- [x] **#7** Storage target decided: **FAT32** (only vfat is mountable). `backup.sh` gzips and splits for the 4 GiB cap.
- [x] **#8/#10/#11** Backup done, verified (15/15 MD5 match), SHA-256 recorded, stored in
      `downloads/maintainer-car/backup-2026-12-30/` (1.8 GB incl. fail-safe, OS, data_persist, whole UI). Read-only; car
      left as found. The no-compression `backup.sh` was the one that ran.
- [x] **#9** Covered by `backup.sh`: all MTD (incl. fail-safe), ffx00/ffx01, data_persist, eMMC boot areas, maps (optional).
- [ ] **#10** Pull everything off, hash it (SHA-256), and verify it: re-extract the `tar` and read an image on the PC. Store
      under `downloads/maintainer-car/<date>/` (git-ignored); record the manifest and hashes in `MAINTAINER-CAR.md`. Bytes
      are never committed.
- [ ] **#11** Remove the keyboard and sticks; confirm the car is left exactly as found.

**Done when:** the backup is off the car and verified, the version and network state are recorded, and `[MC]` says which
access route worked.

## Phase 1b — the anti-brick image (CAR-8)

- [x] **#12** Not needed as a separate step: `backup.sh` reads the whole SPI-NOR (incl. the 7 MB fail-safe) from
      `/dev/mtdblock*` in software. A CH341A is only ever needed to *write* an image back to a unit that will not boot.

## Phase 2 — persistent SSH (C2, not yet designed)

The *hardened remote access* module of [`design/id7-successor.md`](../design/id7-successor.md) §6.3. Cannot be finalized
before Phase 1 (CAR-11): its design depends on what Phase 1 #6 finds about the Wi-Fi and the stock `sshd`.

- [x] **#13** Phase 2a done and **proven**: `ssh-enable.sh` (our sshd on :22, ECDSA host key, ECDSA user key, login `cmu` =
      root, firewall opened for :22). Connected over the hotspot and pulled the whole UI live (`jci-live.tar`, 5964 files).
      Needed an **ECDSA** key because the unit is OpenSSH 5.9 (pre-ed25519). Non-persistent (cleared by reboot).
- [ ] **#15** Phase 2b — persistence across reboots: restart our sshd and re-open the firewall for :22 *after* the CMU
      re-applies its firewall (~100 s post-boot, per ID7). Through the factory hook `/data_persist/dev/bin/autorun`, which
      `start_normal_mode.sh` already calls: no write to the root filesystem, undone by deleting the file (CAR-17).
- [ ] **#16** From-anywhere access (optional, CAR-Q5/Q6): reverse tunnel to a VPS, or Tailscale on armv7/old-glibc. Only if
      wanted; garage/home-LAN SSH already works.

## Phase 3 — the slow first minute (CAR-19)

What happens and the evidence: `MAINTAINER-CAR.md`, 2026-12-30. The two tests change only the unit's own settings. One at a
time, three or four starts each, with the same telephone and music as usual; note for each start whether the music skips or
changes pitch, and when the UI starts to respond well.

- [~] **#25** **The recorder** (CAR-20, `tools/car/recorder/`). In the car, two drives recorded
      (`MAINTAINER-CAR.md`, 2026-12-30). Version 3 goes on by itself when the ignition comes back. Missing: its installation, and
      a few days of normal driving as the term of comparison for the two tests below.
- [ ] **#17** **Contacts.** Turn off *Download contatti automatico* and *Download cronologia chiamate auto.* in the settings.
      The contacts in the car may not be up to date meanwhile. If the start improves, the cause is the download.
- [ ] **#18** **Radio.** Turn both back on and turn the Wi-Fi off. If the start improves, the cause is the shared radio.
- [ ] **#19** Choose the correction from the results. If neither helped, try `bds` on both cores from the boot hook, after
      `#15` has proven the hook.

## Phase 4 — the UI: simulator, rework, native (C3)

Order and reasons: design §6 (CAR-18). Design first; the code lives in the private repository (CAR-15).

- [~] **#14** Survey the middleware and decide between reworking `/jci` and the native application (CAR-Q8). Surveyed: the UI
      is a thin client and the middleware can stay. Missing: the decision, which waits for `#24`.
- [x] **#20** The private repository exists, empty: `Byloth/124spider-cmu-lab`, cloned beside this one.
- [x] **#27** Greenlight, mzd-kit and its simulator read in depth (`MAINTAINER-CAR.md`, design §6.4). They replace the whole
      system, do not start on 56.00.530, and their simulator cannot run Mazda's UI: `#21` is still needed. We build on
      Mazda's system (CAR-22).
- [x] **#28** The catalogue of the unit: 9,268 elements explained, in the private repository (`catalogue/`). How far to trust it is in
      `MAINTAINER-CAR.md`, 2026-12-30.
- [ ] **#21** Design document of the simulator: the engine, the server that plays the unit, the inputs, the costs measured on
      the car, how a backup is run in isolation (CAR-16).
- [ ] **#22** Extract the messages of the saved starts from the backup and remove the personal data, for the simulator to
      replay.
- [ ] **#23** Measure what the recorder does not see: frame rate, response times, and the messages from the UI to the unit.
      Through the UI's own hook, parked.
- [ ] **#26** From the recordings, list which of the car's values and signals are real on a 124, how often they change and in
      what unit. `BoostPressure` never comes: the unit receives it in message `0x106` and drops it. Next, read that message where it
      leaves `vim_app`.
      It decides what §6.3 can show.
- [ ] **#24** A minimal Rust program on the unit: first that it runs, then that it draws through Wayland. Parked, and beside
      Opera, never in its place.
