#!/bin/sh
# ---------------------------------------------------------------------------------------------------
# recorder.sh — records what the maintainer's CMU does, from the first seconds of every start.
#
# Started by hook.sh at every start of the unit, or by install.sh from the stick (FROM=stick). It only READS the
# unit: /proc, the running log, the shared memory with the car's data, the position service, the message buses.
# It writes to our stick, and a few bytes of state in its own folder. It never touches the root filesystem and
# never shows anything on the screen.
#
# THE UNIT DOES NOT START AT EVERY IGNITION. With the ignition off it can stay on, and only the USB sockets lose
# their power. So a stick that goes away is a pause, not the end: this program waits for it, using no memory, and
# begins a new recording when it is back.
#
# THE RULES IT KEEPS
#   - No stick of ours, no recording: it looks for a folder named CAR-RECORDER, and never writes elsewhere.
#   - It cannot hold the car's services up. The car's data live in shared memory behind a semaphore that
#     the services share. The factory's smdb-read takes it, and being stopped halfway would leave every
#     service waiting and reset the board. So the memory is copied as it is, without the semaphore.
#   - Lowest priority, no logging of its own, a fixed limit on the RAM it uses.
#   - The first start by the hook after the installation records nothing: it only proves that the hook works.
#   - What it did is written in its own folder, in hook.log, also when there was no stick to write to.
#   - Three starts in a row that end abruptly within two minutes, and it stays off until reinstalled.
#
# THE FILE: CAR-RECORDER/S<number>.rec on the stick, one for each recording. Every ten seconds a block is
# compressed, encrypted with a key of that recording and appended, so a power cut loses the last block only.
# The key is in the file, readable only with the private key on the PC. read.mjs is the reader.
#
# Written for the unit's busybox 1.19.2. On this CPU starting a program costs more than what it reads, so the
# shell itself waits, reads the small files and writes the headings, and one `cat` a second does the rest.
# ---------------------------------------------------------------------------------------------------

export PATH=/sbin:/usr/sbin:/bin:/usr/bin

HOME_DIR=/data_persist/car-recorder
RAM=/tmp/car-recorder
LOGS=/var/log/running_log
SHM=/dev/shm
SERVICE_BUS=unix:path=/tmp/dbus_service_socket
HMI_BUS=unix:path=/tmp/dbus_hmi_socket

# Seconds since power-on, unless said otherwise. The tests shorten them.
: "${T_GOOD:=120}"       # a start that lasts this long is a good one
: "${T_CALM:=180}"       # the busy part of the start is over: sample faster
: "${T_STICK:=180}"      # no stick by now: stop recording and wait for one
: "${T_BUS:=240}"        # first look at the message buses
: "${MAX_BAD:=3}"
: "${FROM:=hook}"
: "${MAX_QUEUE_KB:=12288}"
: "${MIN_FREE_KB:=51200}"

mkdir "$RAM" 2>/dev/null || exit 0      # already running
renice 19 $$ >/dev/null 2>&1

up=0
now() { read -r up _ < /proc/uptime; sec=${up%.*}; }
now

# -- state: small files in our own folder -------------------------------------------------------------
get() { v=0; [ -f "$HOME_DIR/$1" ] && read -r v < "$HOME_DIR/$1"; case "$v" in ''|*[!0-9]*) v=0 ;; esac; }
put() { echo "$2" > "$HOME_DIR/$1.new" && mv "$HOME_DIR/$1.new" "$HOME_DIR/$1" && fsync "$HOME_DIR/$1" 2>/dev/null; }

get starts; start=$((v + 1)); put starts "$start"
trace() { echo "$up start $start: $1" >> "$HOME_DIR/hook.log" && fsync "$HOME_DIR/hook.log" 2>/dev/null; }
tail -n 60 "$HOME_DIR/hook.log" > "$RAM/hook.log" 2>/dev/null && cat "$RAM/hook.log" > "$HOME_DIR/hook.log"
trace "recorder, from the $FROM"
get bad; bad=$v

# -- the stick ----------------------------------------------------------------------------------------
# The unit mounts a stick with errors=remount-ro, and cuts its power at every ignition off: a stick left with an error
# would become read-only and stay silent. Ours is made writable again, and the attempt is written down.
stick=; ro_told=
make_writable()
{
    mount -o remount,rw "$dev" "$mp" 2>/dev/null && w=yes || w=no
    [ "$ro_told" = "$w" ] || { ro_told=$w; trace "the stick was read-only; writable again: $w"; }
}
find_stick()
{
    stick=
    while read -r dev mp type opts _; do
        case "$mp" in
            */sd_nav*) ;;       # the navigation card: never touched
            /tmp/mnt/sd*|/mnt/sd*) [ "$type" = vfat ] && [ -b "$dev" ] && [ -d "$mp/CAR-RECORDER" ] && {
                stick="$mp/CAR-RECORDER"; stick_mp="$mp"
                case ",$opts," in *,ro,*) make_writable ;; esac
                return 0
            } ;;
        esac
    done < /proc/mounts
    return 1
}

note()
{
    { echo "start $start, $sec s: $2" >> "$stick/$1"; } 2>/dev/null && fsync "$stick/$1" 2>/dev/null ||
        trace "could not write on the stick: $2"
}

helpers=                 # programs of ours that run beside this one
leave() { [ -z "$helpers" ] || kill $helpers 2>/dev/null; rm -rf "$RAM"; exit 0; }

uninstall()
{
    H=/data_persist/dev/bin/autorun
    grep -q 'car-recorder hook' "$H" 2>/dev/null && rm -f "$H"
    mv "$stick/UNINSTALL" "$stick/UNINSTALLED" 2>/dev/null
    note NOTES.txt "uninstalled"
    rm -rf "$HOME_DIR"
    sync
    leave
}

no_stick()
{
    trace "no stick with a CAR-RECORDER folder until $sec s"
    { cat /proc/partitions /proc/mounts; dmesg | grep -iE 'usb|sd[a-z]|fat' | tail -n 60; } > "$HOME_DIR/no-stick.txt" 2>/dev/null
}

# -- not allowed to record: say so on the stick, if there is one, and stop -----------------------------
wait_stick()
{
    while [ "$sec" -lt "$T_STICK" ]; do
        find_stick && return 0
        sleep 2; now
    done
    no_stick
    return 1
}

if [ "$bad" -ge "$MAX_BAD" ] && [ "$FROM" = hook ]; then
    trace "off, after $bad abrupt starts"
    if wait_stick; then
        [ -e "$stick/UNINSTALL" ] && uninstall
        note NOTES.txt "OFF: $bad starts in a row ended abruptly. Install again to turn it on."
    fi
    leave
fi
put bad $((bad + 1))
ended_well=0
good() { [ "$ended_well" = 1 ] || { ended_well=1; put bad 0; }; }

if [ ! -f "$HOME_DIR/proven" ] && [ "$FROM" = hook ]; then
    trap 'good; leave' TERM INT HUP
    wait_stick && note NOTES.txt "the hook works: this start is a trial, recording begins with the next one"
    while [ "$sec" -lt "$T_GOOD" ]; do sleep 2; now; done
    put proven 1
    trace "trial done"
    good
    leave
fi

# -- blocks: written in RAM, then compressed, encrypted and queued ------------------------------------
KEY=
B="$RAM/block"
: > "$B"

make_key()
{
    KEY=$( { dd if=/dev/urandom bs=64 count=1 2>/dev/null; cat /proc/interrupts /proc/stat /proc/uptime "$HOME_DIR/seed" 2>/dev/null; } |
        openssl dgst -sha256 2>/dev/null )
    KEY=${KEY##* }
    { echo "$KEY"; echo "$start $up"; } | openssl dgst -sha256 2>/dev/null > "$HOME_DIR/seed"
    KEY=${KEY%"${KEY#????????????????????????????????}"}
    [ ${#KEY} -eq 32 ] || return 1
    printf %s "$KEY" | openssl rsautl -encrypt -oaep -pubin -inkey "$HOME_DIR/public.pem" > "$RAM/key" 2>/dev/null
    set -- $(wc -c < "$RAM/key")
    [ "$1" = 256 ] || return 1
    { printf 'CARREC1 %s %s\n' "$start" "$1"; cat "$RAM/key"; } > "$RAM/q.0000000"
}

close_block()
{
    [ -s "$B" ] || return
    seq=$((seq + 1))
    n=$(printf %07d "$seq")
    gzip -c < "$B" | openssl enc -aes-128-cbc -K "$KEY" -iv "$(printf %032x "$seq")" > "$RAM/enc" 2>/dev/null
    set -- $(wc -c < "$RAM/enc")
    { printf 'B %s %s %s\n' "$seq" "$up" "$1"; cat "$RAM/enc"; } > "$RAM/tmp" && mv "$RAM/tmp" "$RAM/q.$n"
    : > "$B"
}

# Move the queue to the stick. Fails when the stick is gone, full or read-only.
drain()
{
    find_stick || return 1
    [ -n "$OUT" ] || OUT="S$(printf %05d "$start").rec"
    set -- "$RAM"/q.*
    [ -e "$1" ] || return 0
    [ -n "$told" ] || { told=1; trace "recording on $stick/$OUT"; }
    cat "$@" >> "$stick/$OUT" 2>/dev/null || return 1
    fsync "$stick/$OUT" 2>/dev/null || return 1
    rm -f "$@"
}

# The stick is gone, or never came: keep only the blocks it has not received, wait for it, and begin again.
pause()
{
    trap 'good; leave' TERM INT HUP
    if [ -n "$OUT" ]; then trace "paused: the stick is gone"; else no_stick; rm -f "$RAM"/q.*; fi
    [ -z "$helpers$bus_pids" ] || kill $helpers $bus_pids 2>/dev/null
    helpers=; bus_pids=; sig_open=0; exec 5<&-
    rm -rf "$RAM"/sig "$RAM"/sig.pipe "$RAM"/bus.* "$RAM"/m[0-9]
    : > "$B"
    while :; do
        sleep 5; now
        [ "$ended_well" = 1 ] || [ "$sec" -lt "$T_GOOD" ] || good
        find_stick || continue
        [ -z "$OUT" ] || drain || continue
        break
    done
    get starts; start=$((v + 1)); put starts "$start"
    trace "the stick is back"
    begin
}

finish()
{
    trap '' TERM INT HUP
    now
    next_log
    { [ "$log_open" = 0 ] || { mark log; cat <&3; }
      [ "$sig_open" = 0 ] || { mark signals; cat <&5; }
      mark end; } >> "$B" 2>/dev/null
    close_block; drain
    good
    leave
}

# -- what is recorded ---------------------------------------------------------------------------------
# Every piece starts with a line "@@ <name> <seconds since power-on>".
mark() { echo "
@@ $1 $up"; }

# The running log. Its descriptor stays open, so each read continues where the last one stopped. When the unit
# renames the file to log_previous, the rest of it is still read before moving to the new one.
log_open=0
open_log() { [ "$log_open" = 1 ] || { [ -f "$LOGS/log" ] && exec 3< "$LOGS/log" && log_open=1; }; }
next_log()
{
    [ "$log_open" = 1 ] && [ -f "$LOGS/log" ] && ! [ "$LOGS/log" -ef /proc/$$/fd/3 ] || return
    { mark log; cat <&3; exec 3< "$LOGS/log"; } >> "$B"
}

# The signals of the car. The unit turns what it hears on the car's network into messages on its buses, and many
# values, the turbo pressure among them, exist only there. We listen to those and to nothing else, all the time;
# the unit's own process-log keeps them in a file that turns over, read like the running log.
CAR_SIGNALS="type='signal',path_namespace='/com/jci/vbs'"
sig_open=0
open_signals()
{
    [ "$sig_open" = 0 ] || return
    if [ ! -p "$RAM/sig.pipe" ]; then
        [ -S "${SERVICE_BUS#*=}" ] && [ -S "${HMI_BUS#*=}" ] && [ -x /usr/bin/dbus-monitor ] || return
        mkfifo "$RAM/sig.pipe" || return
        /jci/tools/process-log "$RAM/sig/" 256 < "$RAM/sig.pipe" > /dev/null 2>&1 &
        helpers="$helpers $!"
        for b in $SERVICE_BUS $HMI_BUS; do
            nice -n -19 dbus-monitor --address "$b" "$CAR_SIGNALS" > "$RAM/sig.pipe" 2>/dev/null &
            helpers="$helpers $!"
        done
    fi
    [ -f "$RAM/sig/log" ] && exec 5< "$RAM/sig/log" && sig_open=1
}
next_signals()
{
    [ "$sig_open" = 1 ] && [ -f "$RAM/sig/log" ] && ! [ "$RAM/sig/log" -ef /proc/$$/fd/5 ] || return
    { mark signals; cat <&5; exec 5< "$RAM/sig/log"; } >> "$B"
}

line() { [ -r "$2" ] && read -r l < "$2" && echo "$1 $l"; }

sample_system()
{
    mark sys
    line load /proc/loadavg
    line freq /sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq
    line temp /sys/class/thermal/thermal_zone0/temp
    { read -r a; read -r b; read -r c; echo "$a
$b
$c"; } < /proc/stat
    { read -r a; read -r b; read -r c; read -r d; echo "$a
$b
$c
$d"; } < /proc/meminfo
}

# Processes, threads of Bluetooth and of the UI, and the new log lines, with one `cat`. The headings are small
# files written by the shell. The live data are copied whole, names included: it costs less than a program that
# cuts them, and repeated names compress to almost nothing.
LIVE="$SHM/smdb_vdm_vdt_current_data"
sample_files()
{
    mark proc > "$RAM/m1"; mark threads > "$RAM/m2"; mark log > "$RAM/m4"
    set --
    [ $((t % 2)) -ne 0 ] ||
        set -- "$RAM/m1" /proc/[0-9]*/stat "$RAM/m2" /proc/$bds/task/[0-9]*/stat /proc/$opera/task/[0-9]*/stat
    if [ "$log_open" = 1 ]; then cat "$@" "$RAM/m4" - <&3; else [ $# = 0 ] || cat "$@"; fi 2>/dev/null
}

# The values that change fast: the live data and the new signals, again with one `cat`.
sample_fast()
{
    set --
    [ -f "$LIVE" ] && { mark "db:${LIVE##*/smdb_}" > "$RAM/m3"; set -- "$RAM/m3" "$LIVE"; }
    mark signals > "$RAM/m5"
    if [ "$sig_open" = 1 ]; then cat "$@" "$RAM/m5" - <&5; else [ $# = 0 ] || cat "$@"; fi 2>/dev/null
}

sample_databases()
{
    for f in "$SHM"/smdb_*; do
        [ -f "$f" ] || continue
        mark "db:${f##*/smdb_}"
        cat "$f"
    done
}

sample_position()
{
    [ -S /tmp/dbus_service_socket ] || return
    mark "position:$1"
    dbus-send --address=$SERVICE_BUS --print-reply --reply-timeout=1000 --type=method_call \
        --dest=com.jci.lds.data /com/jci/lds/data "com.jci.lds.data.$1" 2>&1
}

sample_slow()
{
    mark ps;         ps 2>/dev/null
    mark interrupts; cat /proc/interrupts
    mark net;        cat /proc/net/dev
    mark disks;      cat /proc/diskstats
    mark df;         df -k 2>/dev/null
    bds=$(pidof bds); opera=$(pidof opera); bds=${bds%% *}; opera=${opera%% *}
}

# Twenty seconds of everything that travels on the two buses, now and then: an inventory of the signals.
# At normal priority: the bus keeps in memory what a slow listener has not read yet.
watch_buses()
{
    [ -x /usr/bin/dbus-monitor ] || return
    for b in service:$SERVICE_BUS hmi:$HMI_BUS; do
        [ -S "${b##*=}" ] || continue
        n=${b%%:*}
        ( ulimit -f 6000; exec nice -n -19 dbus-monitor --address "${b#*:}" > "$RAM/bus.$n" 2>/dev/null ) &
        bus_pids="$bus_pids $!"
    done
    bus_until=$((sec + 20))
}
stop_buses()
{
    kill $bus_pids 2>/dev/null; bus_pids=
    for n in service hmi; do
        [ -f "$RAM/bus.$n" ] || continue
        { mark "bus:$n"; cat "$RAM/bus.$n"; } >> "$B"
        rm -f "$RAM/bus.$n"
        close_block
    done
    bus_until=0
}

# -- the loop -----------------------------------------------------------------------------------------
begin()
{
    OUT=; told=; seq=0; t=0; calm=0; bus_until=0; bus_pids=
    next_bus=$T_BUS; [ "$sec" -lt "$T_BUS" ] || next_bus=$((sec + 60))
    make_key || leave
    { mark start; echo "start $start"; echo "bad $bad"; cat /proc/cmdline; grep JCI_SW /jci/version.ini; ls -la "$SHM"; } >> "$B" 2>/dev/null
    trap finish TERM INT HUP
}
mkfifo "$RAM/clock" && exec 4<> "$RAM/clock" || leave       # nobody writes to it: reading it is a way to wait
bds=none; opera=none
begin

while :; do
    now
    [ "$ended_well" = 1 ] || [ "$sec" -lt "$T_GOOD" ] || good
    [ "$calm" = 1 ] || [ "$sec" -lt "$T_CALM" ] || { calm=1; { mark dmesg; dmesg; } >> "$B"; }

    open_log; open_signals 2>/dev/null
    { sample_system
      sample_files
      sample_fast
      if [ $((t % 2)) -eq 1 ]; then sample_position GetPosition; fi
      if [ $((t % 30)) -eq 5 ]; then sample_slow; sample_position GetSatelliteInfo; fi
      if [ $((t % 60)) -eq 12 ]; then sample_databases; fi
    } >> "$B" 2>/dev/null
    # Braces above, not parentheses: sample_slow has to set the process ids in this shell.
    [ $((t % 4)) -ne 3 ] || { next_log; next_signals; } 2>/dev/null

    if [ $((t % 10)) -eq 9 ]; then
        close_block
        if ! drain; then
            # Gone, full or read-only after a first success: pause. Not there yet: go on, within limits.
            set -- $(du -sk "$RAM")
            if [ -n "$OUT" ] || [ "$sec" -ge "$T_STICK" ] || [ "$1" -gt "$MAX_QUEUE_KB" ]; then
                pause
                continue
            fi
        elif [ -e "$stick/UNINSTALL" ]; then uninstall
        fi
    fi
    if [ $((t % 60)) -eq 39 ] && [ -n "$OUT" ]; then
        set -- $(df -k "$stick_mp" 2>/dev/null | tail -n 1)
        case "$4" in ''|*[!0-9]*) ;; *) [ "$4" -ge "$MIN_FREE_KB" ] || { note NOTES.txt "the stick is full"; finish; } ;; esac
    fi

    if [ "$bus_until" -gt 0 ]; then [ "$sec" -lt "$bus_until" ] || stop_buses
    elif [ "$sec" -ge "$next_bus" ]; then watch_buses; next_bus=$((sec + 600)); fi

    t=$((t + 1))
    if [ "$calm" = 1 ]; then
        for _ in 1 2 3; do usleep 220000; now; sample_fast >> "$B"; done
        usleep 220000
    else
        read -r -t 1 _ <&4
    fi
done
