#!/bin/sh
# ---------------------------------------------------------------------------------------------------
# backup.sh — complete, read-only backup of the maintainer's CMU (Fiat 56.00.530 EU N).
#
# Runs exactly like the probe: copied onto the stick AS tweaks.sh, launched by the signed
# cmu_dataretrieval.up entry vector (see README.md). It READS the unit and WRITES only to the stick it
# runs from. It does not remount the root filesystem read-write, copies nothing onto the car, installs
# nothing, does not reboot. The watchdog is disabled only so a long read is not cut off; that is a
# volatile /sys toggle and resets at the next boot.
#
# NO COMPRESSION on purpose: this i.MX6 (~1.4 BogoMIPS) makes gzip the bottleneck, and every raw image
# already fits under the FAT32 4 GiB per-file limit, so the backup is I/O-bound (~minutes) not
# CPU-bound (~an hour). Raw images also restore and loop-mount directly on the PC with no extra step.
#
# Device map, measured by probe.sh on this car:
#   SPI-NOR ~8 MB from /dev/mtdblock0..8 (7 = fail-safe) — the anti-brick set, readable in software.
#   /dev/ffx00 ~22 MB ; /dev/ffx01 ~931 MB = the OS (p1 = rootfs "/" relfs ro).
#   /dev/mmcblk0p2 ~586 MB = /tmp/mnt/data_persist ; /dev/mmcblk0boot0,1 ~1 MB each.
#   /dev/mmcblk0p1 ~3.25 GB = internal resources (TTS voices, UI assets, Gracenote; NOT the nav maps,
#                             which live on the SD card). Big, optional: only on an 8 GB+ stick.
# Sizes: raw essentials ≈ 1.8 GB (fits a 4 GB stick); resources add ≈ 3.1 GB (needs 8 GB+).
# ---------------------------------------------------------------------------------------------------

MYDIR=$(dirname "$(readlink -f "$0")" 2>/dev/null || echo /tmp/mnt/sda1)
OUT="$MYDIR/CAR-BACKUP"
LOG="$OUT/backup-log.txt"
SUMS="$OUT/MD5SUMS.txt"

echo 1 > "/sys/class/gpio/Watchdog Disable/value" 2>/dev/null

say()
{
    sleep 2
    killall jci-dialog 2>/dev/null
    /jci/tools/jci-dialog --info --title="CAR BACKUP" --text="$1" --no-cancel &
}
note() { echo "$(date 2>/dev/null): $*" >> "$LOG"; }

mkdir -p "$OUT" 2>/dev/null
note "backup started"
say "Backup started (no compression, ~6-10 min). Do NOT remove the USB stick until the final message."

# -- provenance -----------------------------------------------------------------------------------
cp -a /jci/version.ini "$OUT/version.ini" 2>/dev/null
{ uname -a; echo; cat /proc/mtd; echo; cat /proc/partitions; echo; df -h; } > "$OUT/system.txt" 2>&1

# image <name> <device> : raw dd a device to the stick, record its md5. Skip cleanly if absent.
image()
{
    _name="$1"
    _dev="$2"
    [ -e "$_dev" ] || { note "skip $_name: $_dev absent"; return; }
    note "image $_name from $_dev"
    dd if="$_dev" of="$OUT/$_name.img" bs=1M 2>>"$LOG"
    md5sum "$OUT/$_name.img" >> "$SUMS" 2>/dev/null
}

# -- 1. the flash chip: the anti-brick set, a few MB -----------------------------------------------
say "1/5  Flash chip (bootloader and fail-safe)..."
for n in 0 1 2 3 4 5 6 7 8; do
    [ -e "/dev/mtdblock$n" ] || continue
    dd if="/dev/mtdblock$n" of="$OUT/nor-mtd$n.img" bs=1M 2>>"$LOG"
    md5sum "$OUT/nor-mtd$n.img" >> "$SUMS" 2>/dev/null
done

# -- 2. the files that matter for a restore (the easy-restore layer; plain tar, no gzip) ------------
say "2/5  System files (/jci, /etc, settings)..."
note "tar /jci /etc /mnt/data_persist"
tar -cf "$OUT/files.tar" -C / jci etc mnt/data_persist 2>>"$LOG"
md5sum "$OUT/files.tar" >> "$SUMS" 2>/dev/null

# -- 3. the operating system and the persistent data, as raw block images --------------------------
say "3/5  Operating system image (a few minutes)..."
image ffx00            /dev/ffx00
image ffx01-os         /dev/ffx01
image data_persist     /dev/mmcblk0p2
image mmcblk0boot0     /dev/mmcblk0boot0
image mmcblk0boot1     /dev/mmcblk0boot1

# -- 4. internal resources (TTS voices, UI assets, Gracenote): big, optional, only if room ---------
FREE=$(df -k "$OUT" 2>/dev/null | awk 'NR==2 {print $4}')
[ -z "$FREE" ] && FREE=0
if [ "$FREE" -gt 3400000 ]; then
    say "4/5  Internal resources: TTS voices, UI assets (a few minutes)..."
    note "image resources /dev/mmcblk0p1 (internal assets, not nav maps)"
    image resources-mmcblk0p1 /dev/mmcblk0p1
else
    say "4/5  Skipping internal resources (TTS/UI assets): not enough room, and not critical. A larger FAT32 stick would include it."
    note "skip resources: only ${FREE}k free"
fi

# -- 5. finish -------------------------------------------------------------------------------------
sync
sync
note "backup finished"
say "DONE. Remove the USB stick and bring back the CAR-BACKUP folder. Check backup-log.txt for any error."
sleep 25
exit 0
