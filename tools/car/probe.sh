#!/bin/sh
# ---------------------------------------------------------------------------------------------------
# probe.sh — read-only reconnaissance of the maintainer's CMU, before any backup.
#
# WHAT IT IS. This is the payload run by the signed dataretrieval entry vector on a USB-tweakable
# build (Fiat 56.00.530 EU N, [MC]). The stick holds the genuine `cmu_dataretrieval.up` and a
# `dataRetrieval_config.txt` whose line `CMD_LINE=sh /mnt/sd*/tweaks.sh` makes the CMU run, as root,
# the file named tweaks.sh on the stick. You copy THIS file onto the stick AS tweaks.sh. See README.md.
#
# WHAT IT DOES. It only READS the unit and WRITES to the stick it runs from. It does NOT remount the
# root filesystem read-write, does NOT copy anything onto the CMU, does NOT install or persist
# anything, does NOT reboot. When it finishes the car is exactly as it was. Its whole purpose is to
# collect the facts — partition layout, free space, sizes, what the kernel can mount, the network and
# SSH state — that the real backup needs, so the backup is designed on measurements, not guesses.
#
# It is written for the unit's busybox /bin/sh: POSIX only, no bashisms. Every step tolerates failure.
# ---------------------------------------------------------------------------------------------------

MYDIR=$(dirname "$(readlink -f "$0")" 2>/dev/null || echo /tmp/mnt/sda1)

# The CMU reboots itself if the watchdog is not fed. Disable it so a slow read cannot cut us off.
echo 1 > "/sys/class/gpio/Watchdog Disable/value" 2>/dev/null

# On-screen feedback — there is no terminal. Same tool the unit's own scripts use.
say()
{
    sleep 2
    killall jci-dialog 2>/dev/null
    /jci/tools/jci-dialog --info --title="CAR PROBE" --text="$1" --no-cancel &
}

say "Reading the system. Do NOT remove the USB stick until the final message."

OUT="$MYDIR/CAR-PROBE"
mkdir -p "$OUT" 2>/dev/null

# grab <name> <command...> : run a command, send all its output to a file, never abort on failure.
grab()
{
    _n="$1"
    shift
    { "$@"; } > "$OUT/$_n.txt" 2>&1 || true
}

# -- Identity and hardware -------------------------------------------------------------------------
grab version          cat /jci/version.ini
grab uname            uname -a
grab cpuinfo          cat /proc/cpuinfo
grab meminfo          cat /proc/meminfo
grab cmdline          cat /proc/cmdline
grab kver             cat /proc/version

# -- Storage: the whole point of the probe ---------------------------------------------------------
grab mtd              cat /proc/mtd
grab partitions       cat /proc/partitions
grab mounts           cat /proc/mounts
grab mount            mount
grab df               df -h
grab dev-block        ls -l /dev/mmcblk* /dev/mtd* /dev/mtdblock*
grab filesystems      cat /proc/filesystems
grab usb-mounts       ls -la /tmp/mnt

# Sizes of what the backup will copy — decides how big the target disk must be, and whether FAT32
# (4 GB per-file cap) forces splitting.
grab sizes            du -sh /jci /mnt/data_persist /etc /config /config-mfg /opt /usr/local

# -- Tools available on the unit (tar? dd? gzip? nanddump? rsync? ssh?) ----------------------------
grab tools            sh -c 'for t in tar gzip gunzip dd cat nanddump flash_erase busybox sshd dropbear scp rsync openssl md5sum sha256sum split find mount; do printf "%s: " "$t"; command -v "$t" 2>/dev/null || which "$t" 2>/dev/null || echo "(not found)"; done'
grab busybox          busybox 2>&1

# -- Kernel config and modules (what filesystems/features are built in) ----------------------------
grab lsmod            lsmod
{ cat /proc/config.gz 2>/dev/null | gunzip 2>/dev/null; } > "$OUT/kernel-config.txt" 2>&1 || true

# -- Running system --------------------------------------------------------------------------------
grab ps               ps
grab processes        sh -c 'ps w 2>/dev/null || ps -w 2>/dev/null || ps'
grab dmesg            dmesg

# -- The UI and apps (for the restore, and to survey the middleware later) -------------------------
grab jci-top          ls -la /jci
grab jci-tree         ls -laR /jci
grab jci-scripts      ls -la /jci/scripts
grab start-normal     cat /jci/scripts/start_normal_mode.sh
grab additional-apps  cat /jci/opera/opera_dir/userjs/additionalApps.json
{ find / -name 'versions.ini*' 2>/dev/null; } > "$OUT/versions-ini-locations.txt" 2>&1 || true

# -- Network and SSH: what makes Phase 2 (remote access) designable (CAR-11) ------------------------
grab ifconfig         ifconfig -a
grab iwconfig         iwconfig
grab iwlist           sh -c 'iwlist scan 2>/dev/null | head -80'
grab routes           sh -c 'route -n 2>/dev/null; ip addr 2>/dev/null; ip route 2>/dev/null'
grab listening        sh -c 'netstat -ltnup 2>/dev/null || netstat -ltn 2>/dev/null'
grab sshd-config      cat /etc/ssh/sshd_config
grab wpa              sh -c 'cat /etc/wpa_supplicant*.conf 2>/dev/null; ls -la /etc/wpa* 2>/dev/null'
grab wifi-scripts     sh -c 'ls -la /jci/scripts/*wifi* /jci/scripts/*net* 2>/dev/null'

# Copy the small, important files verbatim too, not just listings.
mkdir -p "$OUT/files" 2>/dev/null
for f in /jci/version.ini /etc/ssh/sshd_config /jci/scripts/start_normal_mode.sh \
         /jci/opera/opera_dir/userjs/additionalApps.json; do
    cp -a "$f" "$OUT/files/" 2>/dev/null || true
done

sync
sync

say "DONE. You may remove the USB stick now. Bring back the CAR-PROBE folder."
sleep 20
exit 0
