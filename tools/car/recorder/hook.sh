#!/bin/sh
# car-recorder hook. Installed as /data_persist/dev/bin/autorun, which the factory's own
# /jci/scripts/start_normal_mode.sh runs at every start if it exists. Deleting this file undoes it.
# It leaves a line in hook.log before anything else: a start that recorded nothing can then be explained.
D=/data_persist/car-recorder
read -r up _ < /proc/uptime
echo "$up hook" >> "$D/hook.log"
: > /tmp/car-recorder.hook
[ -x "$D/recorder.sh" ] && "$D/recorder.sh" > /dev/null 2>&1 < /dev/null &
