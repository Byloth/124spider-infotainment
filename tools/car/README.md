# Scripts for the maintainer's car

Our own scripts for the field work on the maintainer's **Fiat/Abarth 124 Spider, CMU firmware `56.00.530 EU N`**. Not site
code, and not generic: they target this one car. Plan and decisions: [`../../design/maintainer-car.md`](../../design/maintainer-car.md)
and [`../../TODOs/14-maintainer-car.md`](../../TODOs/14-maintainer-car.md). Field log: `../../research/MAINTAINER-CAR.md`.

Nothing here runs on the dev machine; each script runs **on the CMU**, as root, and only the maintainer can do that.

## How a script runs on this car

`56.00.530` is below the side-load boundary (USB tweaking was removed only after 59.00.449 / Fiat 59.00.524), so the standard
method still works: a **genuine, JCI-signed** diagnostic package, `cmu_dataretrieval.up`, is accompanied by
`dataRetrieval_config.txt` whose line `CMD_LINE=sh /mnt/sd*/tweaks.sh` makes the CMU run, as root, the file named `tweaks.sh`
on the stick. So we supply our script **as `tweaks.sh`**. Both the `.up` and the config come unchanged from the held package
`downloads/ameridan/autorun_copy_to_usb.zip` (git-ignored); they are not modified.

No mp3 method, no serial console, no dashboard: the USB front door is still open on this build.

## Step 1 — the probe (read-only)

`probe.sh` only reads the unit and writes a `CAR-PROBE` folder back onto the stick. It does not remount anything read-write,
copies nothing onto the car, installs nothing, and does not reboot. Its job is to measure the unit so the real backup is built
on facts (partition names and sizes, free space, which filesystems the kernel can mount, the network and SSH state).

**Assemble the probe stick** (a small USB stick is enough — the probe output is text):

1. Use a **small USB 2.0 stick, 1–2 GB**, formatted **FAT32 on Windows**, empty. This matters: large sticks and USB 3.0
   sticks are the number-one cause of "nothing happens" on 56.x — 1–2 GB USB 2.0 ones have fixed it repeatedly.
2. Copy the **entire contents** of `downloads/maintainer-car/probe-stick/` to the stick **root** — every file *and* the four
   `00-*` / `01-*` folders. The CMU only processes the stick when the whole package is present (the 1-byte `jci-autoupdate`
   marker in particular); a trimmed stick is read but never runs. The only file changed from the original package is
   `tweaks.sh`, which is our read-only probe.
3. **Those `00-*` / `01-*` folders install nothing here.** They are the ID7 persistence that the *original* `tweaks.sh` would
   have copied to the car; our `tweaks.sh` does not — it is the only thing that runs, and it only reads. The probe stays
   zero-footprint.

**Run it:**

1. In the car, press START once **without any pedal** to reach ACC (engine off). Let the unit boot.
2. Plug the stick into the original hub's USB port.
3. Wait **5 to 10 minutes** — on 56.x the first message can take that long; keep ACC on. If a dialog asks you to acknowledge
   the OS version, **tap it** (touchscreen). Then our **"CAR PROBE"** dialog appears ("Reading the system…"), then **"DONE"**.
4. If nothing appears after ~10 minutes, remove the stick and **check it on the PC for a `CAR-PROBE` folder**: if it is there,
   the script ran (the dialog just did not show) and we have the data. If it is not, the package did not trigger — the usual
   fix is a smaller USB 2.0 stick (step 1); otherwise say so and we look at the trigger before trying again.
5. On "DONE", remove the stick.

**Bring it back:** copy the whole `CAR-PROBE` folder off the stick into `downloads/maintainer-car/probe-<date>/` here (that
path is git-ignored — the probe output is this car's data and is never committed). Then I design the backup from it.

## Step 2 — the backup

Written only after the probe output is read, so the device names, the storage target and the split strategy are known rather
than guessed. It will need a **large** second USB disk as the target (the OS image is a few GB). See `design/maintainer-car.md`
§4.


## Step 2 — the backup (ready)

`backup.sh` is the complete, read-only backup, built on the probe's measured device map. Same entry trick: it is deployed as
`tweaks.sh`. It reads the unit and writes a `CAR-BACKUP` folder to the stick; it remounts nothing, installs nothing, does not
reboot. It captures: all flash/MTD partitions (incl. the fail-safe), `/jci`+`/etc`+`data_persist` as a tar, the OS block images
(ffx00/ffx01), `data_persist`, the eMMC boot areas, and — only on an 8 GB+ stick — the internal resources partition (TTS
voices, UI assets, Gracenote; **not** the nav maps, which live on the SD card). **Raw images, no compression** — gzip is the
bottleneck on this i.MX6, and every raw image already fits under the FAT32 4 GiB limit, so the backup is I/O-bound (~6-10 min).

**Assemble the backup stick:**

1. A **4 GB FAT32 stick is enough** for the essential backup (≈700 MB: flash/fail-safe, `/jci`+`/etc`+`data_persist`, the OS
   image, boot areas). The large internal-resources partition (TTS/UI assets, ~2 GB — not the nav maps) is added only on an
   **8 GB+** stick; the script skips it cleanly when space is short.
2. Copy the **entire contents** of `downloads/maintainer-car/backup-stick/` to the stick root (same full package as the
   probe; the only changed file is `tweaks.sh`, now the backup). The `00-*`/`01-*` folders are inert — the backup never runs
   them.

**Run it:** same as the probe (ignition off → insert → START once to ACC). **Keep the car powered for 20-40 minutes** — idle
the engine or connect a battery charger, so ACC does not drain the battery. Wait for the step dialogs (1/5 … 5/5) and then
**"DONE"**. Remove the stick, bring back the `CAR-BACKUP` folder into `downloads/maintainer-car/`, and check `backup-log.txt`
for errors.

**On the PC afterwards:** the images are raw `.img` (loop-mountable directly, no decompression); `files.tar` opens as-is.
Verify `MD5SUMS.txt`; then I re-hash everything with SHA-256 and record the manifest in `MAINTAINER-CAR.md`.

## Step 3 — the recorder (`recorder/`)

Records what the unit does: load, all the logs, the car's data, the position. It stays in the car, in the factory's own boot
hook, and works only while its stick is in. With the ignition off the unit can stay on and only the USB sockets go off: the
recorder then waits, and begins a new recording when the stick is back. Design: `design/maintainer-car.md` §6.2.

| File | Runs on | What it is |
| --- | --- | --- |
| `install.sh` | the car, once | Copies the other two into `data_persist`. Deployed as `tweaks.sh` |
| `hook.sh` | the car | Installed as `/data_persist/dev/bin/autorun`; starts the recorder |
| `recorder.sh` | the car | The recorder. Its header holds the rules it keeps |
| `read.mjs` | the PC | Decrypts the recordings and makes tables of them |

**Install it**, parked, with the engine off:

1. Copy the **contents** of `downloads/maintainer-car/recorder-stick/` to the root of an empty FAT32 stick.
2. Start as for the probe, and wait for the message **"CAR RECORDER 3"**. If it says **"NOT INSTALLED"**, the reason follows and nothing changed.
3. The message says **"RECORDING"**, and whether the automatic start has been seen to work. Leave the stick in.

**It records from that moment.** The first start by the hook is a trial: it records nothing and writes one line in
`CAR-RECORDER/NOTES.txt`. From the next one there is one `S<number>.rec` for each time the stick comes on. Once the hook is seen to work, the
installer puts its package out of the way by itself; until then, taking the stick out and in starts the recorder.

**If something is missing**, `CAR-RECORDER/CHECK.txt` holds what the installer found, and `hook.log` in the car's
`/data_persist/car-recorder/` has a line for each start, also without a stick.

**Read it:** copy `CAR-RECORDER` into `downloads/maintainer-car/` and run `node tools/car/recorder/read.mjs <folder>`. The
private key is in `downloads/maintainer-car/recorder-key/`: without it the recordings cannot be read, so keep a copy.

**Remove it:** create an empty file named `UNINSTALL` in the stick's `CAR-RECORDER` folder and start the car.

**It turns itself off** after three starts in a row that end abruptly within two minutes, and says so in `NOTES.txt`. Three
very short starts can do that too: install it again.
