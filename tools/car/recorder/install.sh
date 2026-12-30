#!/bin/sh
# ---------------------------------------------------------------------------------------------------
# install.sh — puts the recorder into the maintainer's CMU. Copied onto the stick AS tweaks.sh.
#
# It writes only inside data_persist: the folder car-recorder, and the file dev/bin/autorun that the
# factory's start script already looks for. No change to the root filesystem, no reboot. Then it puts the
# installation package out of the way on the stick, so the same stick can stay in the car and record.
#
# To remove it: create an empty file named UNINSTALL in the stick's CAR-RECORDER folder and start the car.
# ---------------------------------------------------------------------------------------------------

export PATH=/sbin:/usr/sbin:/bin:/usr/bin
MYDIR=$(dirname "$(readlink -f "$0")" 2>/dev/null || echo /tmp/mnt/sda1)
HOME_DIR=/data_persist/car-recorder
HOOK=/data_persist/dev/bin/autorun

say()
{
    echo "$1" >> "$MYDIR/INSTALL.txt"
    sleep 2
    killall jci-dialog 2>/dev/null
    /jci/tools/jci-dialog --info --title="CAR RECORDER" --text="$1" --no-cancel &
}
stop() { say "NOT INSTALLED: $1 Nothing changed."; sync; sleep 25; killall jci-dialog 2>/dev/null; exit 1; }

grep -q 'JCI_SW_VER="MAZ_CMU-150_56.00.530"' /jci/version.ini || stop "this is not firmware 56.00.530."
grep -q '/data_persist/dev/bin/autorun' /jci/scripts/start_normal_mode.sh || stop "the factory hook is missing."
[ -d /data_persist/dev/bin ] || stop "data_persist is not there."
if [ -e "$HOOK" ] && ! grep -q 'car-recorder hook' "$HOOK"; then stop "another program uses the hook."; fi
for f in recorder.sh hook.sh public.pem; do [ -s "$MYDIR/recorder/$f" ] || stop "$f is missing on the stick."; done
for f in recorder.sh hook.sh; do sh -n "$MYDIR/recorder/$f" 2>/dev/null || stop "$f is damaged."; done

# The recorder first, the hook last and in one move: a power cut halfway leaves nothing that starts.
mkdir -p "$HOME_DIR"
for f in recorder.sh public.pem; do
    cp "$MYDIR/recorder/$f" "$HOME_DIR/$f.new" && cmp -s "$MYDIR/recorder/$f" "$HOME_DIR/$f.new" &&
        mv "$HOME_DIR/$f.new" "$HOME_DIR/$f" || stop "$f could not be copied."
done
chmod 755 "$HOME_DIR/recorder.sh"
rm -f "$HOME_DIR/proven" "$HOME_DIR/bad"
sync
cp "$MYDIR/recorder/hook.sh" "$HOOK.new" && chmod 755 "$HOOK.new" && cmp -s "$MYDIR/recorder/hook.sh" "$HOOK.new" &&
    mv "$HOOK.new" "$HOOK" || { rm -f "$HOOK.new"; stop "the hook could not be written."; }
sync

# From now on this is a recording stick: the package must not start again at every ignition.
mkdir -p "$MYDIR/CAR-RECORDER" "$MYDIR/INSTALLER"
for f in cmu_dataretrieval.up jci-autoupdate dataRetrieval_config.txt tweaks.sh; do
    [ -e "$MYDIR/$f" ] && mv "$MYDIR/$f" "$MYDIR/INSTALLER/$f.off"
done
sync

say "INSTALLED. Turn the car off and leave the stick in. The first start is a trial; it records from the second."
sync
sleep 40
killall jci-dialog 2>/dev/null
exit 0
