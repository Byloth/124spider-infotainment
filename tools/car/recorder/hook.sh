#!/bin/sh
# car-recorder hook. Installed as /data_persist/dev/bin/autorun, which the factory's own
# /jci/scripts/start_normal_mode.sh runs at every start if it exists. Deleting this file undoes it.
R=/data_persist/car-recorder/recorder.sh
[ -x "$R" ] && "$R" > /dev/null 2>&1 &
