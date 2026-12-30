#!/bin/sh
# ---------------------------------------------------------------------------------------------------
# install.sh — installs or updates the recorder, writes what it finds, and starts it if it is not running.
# Copied onto the stick AS tweaks.sh, and run by the unit when the stick is put in.
#
# It writes only inside data_persist: the folder car-recorder, and the file dev/bin/autorun that the
# factory's start script already looks for. No change to the root filesystem, no reboot.
#
# When it finds that the hook has already worked in this start, it puts the installation package out of the
# way: from then on the stick only records. Until then the package stays, so the recorder starts anyway.
#
# To remove it: create an empty file named UNINSTALL in the stick's CAR-RECORDER folder and start the car.
# ---------------------------------------------------------------------------------------------------

export PATH=/sbin:/usr/sbin:/bin:/usr/bin
MYDIR=$(dirname "$(readlink -f "$0")" 2>/dev/null || echo /tmp/mnt/sda1)
HOME_DIR=/data_persist/car-recorder
HOOK=/data_persist/dev/bin/autorun
FOLDER="$MYDIR/CAR-RECORDER"
mkdir -p "$FOLDER"

# The unit's dialog shows at most 5 lines, separated by a literal \n, and cuts each at 63 letters. It is 680 pixels
# wide, so about 40 letters are sure to fit.
say()
{
    echo "$1" | sed 's/\(\\n\)\{1,\}/ - /g' >> "$FOLDER/NOTES.txt"; fsync "$FOLDER/NOTES.txt" 2>/dev/null
    sleep 2
    killall jci-dialog 2>/dev/null
    /jci/tools/jci-dialog --info --title="CAR RECORDER 3" --text="$1" --no-cancel &
}
stop() { say "NOT INSTALLED\n\n$1\nNothing was changed."; sync; sleep 25; killall jci-dialog 2>/dev/null; exit 1; }

# -- what happened until now, before touching anything --------------------------------------------------
{
    echo "=================== check"; cat /proc/uptime
    ls -la /data_persist /data_persist/ /data_persist/dev/bin "$HOME_DIR" /tmp/car-recorder /tmp/car-recorder.hook
    for f in starts bad proven hook.log no-stick.txt; do echo "--- $f"; cat "$HOME_DIR/$f"; done
    echo "--- hook"; cat "$HOOK"
    echo "--- running"; ps | grep -E 'recorder|autorun|autostart|start_normal|jci/sm/sm '
    echo "--- storage"; cat /proc/partitions /proc/mounts; ls -la /mnt /tmp/mnt
    echo "--- kernel"; dmesg | grep -iE 'usb|sd[a-z]|fat|relfs|VOL' | tail -n 120
} >> "$FOLDER/CHECK.txt" 2>&1
fsync "$FOLDER/CHECK.txt" 2>/dev/null

# -- install or update -----------------------------------------------------------------------------------
grep -q 'JCI_SW_VER="MAZ_CMU-150_56.00.530"' /jci/version.ini || stop "This is not firmware 56.00.530."
grep -q '/data_persist/dev/bin/autorun' /jci/scripts/start_normal_mode.sh || stop "The factory hook is missing."
[ -d /data_persist/dev/bin ] || stop "The data partition is missing."
if [ -e "$HOOK" ] && ! grep -q 'car-recorder hook' "$HOOK"; then stop "Another program uses the hook."; fi
for f in recorder.sh hook.sh public.pem; do [ -s "$MYDIR/recorder/$f" ] || stop "$f is missing on the stick."; done
for f in recorder.sh hook.sh; do sh -n "$MYDIR/recorder/$f" 2>/dev/null || stop "$f is damaged."; done

# The recorder first, the hook last, each in one move: a power cut halfway leaves nothing that starts by half.
mkdir -p "$HOME_DIR"
put()
{
    cmp -s "$MYDIR/recorder/$1" "$2" && return
    cp "$MYDIR/recorder/$1" "$2.new" && chmod 755 "$2.new" && cmp -s "$MYDIR/recorder/$1" "$2.new" && mv "$2.new" "$2" ||
        stop "$1 could not be copied."
    new=1
}
new=0
for f in recorder.sh public.pem; do put $f "$HOME_DIR/$f"; done
sync
put hook.sh "$HOOK"
[ "$new" = 0 ] || rm -f "$HOME_DIR/bad"
sync

# -- an older version that is running makes room for the new one: it closes its recording by itself ---------
if [ "$new" = 1 ] && [ -d /tmp/car-recorder ]; then
    killall recorder.sh 2>/dev/null
    for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do [ -d /tmp/car-recorder ] || break; sleep 1; done
fi

# -- start it now, if the hook has not --------------------------------------------------------------------
if [ -e /tmp/car-recorder.hook ]; then
    how="Automatic start: OK"
    mkdir -p "$MYDIR/INSTALLER"
    for f in cmu_dataretrieval.up jci-autoupdate dataRetrieval_config.txt tweaks.sh; do
        [ -e "$MYDIR/$f" ] && mv "$MYDIR/$f" "$MYDIR/INSTALLER/$f.off"
    done
else
    how="Automatic start: not checked yet"
fi
if [ -d /tmp/car-recorder ]; then
    now="RECORDING"
else
    FROM=stick setsid "$HOME_DIR/recorder.sh" > /dev/null 2>&1 < /dev/null &
    sleep 3
    if [ -d /tmp/car-recorder ]; then now="RECORDING"; else now="IT DID NOT START"; fi
fi
sync
say "$now\n\n$how\nLeave the stick in."
sleep 40
killall jci-dialog 2>/dev/null
exit 0
