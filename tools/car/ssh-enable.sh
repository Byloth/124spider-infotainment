#!/bin/sh
# ---------------------------------------------------------------------------------------------------
# ssh-enable.sh — Phase 2a: key-only SSH into the maintainer's CMU, the safe inverse of ID7.
#
# Runs like the probe/backup: copied onto the stick AS tweaks.sh, launched by the signed
# cmu_dataretrieval.up entry vector. It reads the PUBLIC key from a file named `authorized_keys` placed
# next to it on the stick.
#
# WHY THIS SHAPE (measured on this car, 56.00.530 EU N):
#   - The stock sshd already runs on 0.0.0.0:36000 with PubkeyAuthentication yes, PasswordAuthentication
#     no, but it reads keys from /config-mfg/authorized_keys — a READ-ONLY squashfs holding only Mazda's
#     factory RSA key. We cannot add a key there.
#   - So we start OUR OWN sshd with a config whose AuthorizedKeysFile is a WRITABLE file in data_persist,
#     containing the maintainer's key. Login user is `cmu` (UID 0 on this unit = root).
#
# WHAT IT WRITES: only inside data_persist (writable, non-boot-critical, and already backed up) — the key
# and a small sshd_config. It does NOT edit the root filesystem, installs NO boot hook, and does NOT
# reboot, so it is NON-PERSISTENT: a reboot clears the running sshd (re-run the stick to start it again).
# Reversible: delete the data_persist/ssh folder, or just reboot. Persistence is a separate, later step.
# ---------------------------------------------------------------------------------------------------

MYDIR=$(dirname "$(readlink -f "$0")" 2>/dev/null || echo /tmp/mnt/sda1)

say()
{
    sleep 2
    killall jci-dialog 2>/dev/null
    /jci/tools/jci-dialog --info --title="CAR SSH" --text="$1" --no-cancel &
}

# data_persist is the writable partition that survives reboots; it is mounted here.
if   [ -d /tmp/mnt/data_persist ]; then DP=/tmp/mnt/data_persist
elif [ -d /mnt/data_persist ];     then DP=/mnt/data_persist
else say "ERROR: data_persist not found. Nothing changed."; sleep 20; exit 1
fi

if [ ! -f "$MYDIR/authorized_keys" ]; then
    say "ERROR: no authorized_keys file on the stick. Nothing changed."
    sleep 20
    exit 1
fi

SSHDIR="$DP/ssh"
mkdir -p "$SSHDIR" 2>/dev/null

# the maintainer's public key, from the stick
cp "$MYDIR/authorized_keys" "$SSHDIR/authorized_keys"
chmod 600 "$SSHDIR/authorized_keys"

# our sshd config: key-only (PasswordAuthentication no). PermitRootLogin is "yes" on purpose: the newer
# "prohibit-password" needs OpenSSH 7+ and this unit's sshd is older and would refuse to start; with
# passwords off, "yes" is still key-only in practice. The config must contain NO inline comments: sshd
# rejects a comment on the same line as a directive.
cat > "$SSHDIR/sshd_config" <<EOF
Port 22
AddressFamily inet
Protocol 2
HostKey /etc/ssh/ssh_host_ecdsa_key
HostKey /etc/ssh/ssh_host_rsa_key
PermitRootLogin yes
StrictModes no
PubkeyAuthentication yes
PasswordAuthentication no
PermitEmptyPasswords no
ChallengeResponseAuthentication no
UsePrivilegeSeparation no
AllowTcpForwarding yes
ClientAliveInterval 15
ClientAliveCountMax 4
AuthorizedKeysFile $SSHDIR/authorized_keys
PidFile /tmp/car-ssh.pid
Subsystem sftp /usr/libexec/sftp-server
EOF

# stop a previous instance of OUR sshd (so the stick can be re-run)
[ -f /tmp/car-ssh.pid ] && kill "$(cat /tmp/car-ssh.pid)" 2>/dev/null

# validate the config and start, capturing sshd's own messages (why it would refuse to start)
SSHD_TEST=$(/usr/sbin/sshd -t -f "$SSHDIR/sshd_config" 2>&1)
START_ERR=$(/usr/sbin/sshd -f "$SSHDIR/sshd_config" 2>&1)

# The CMU firewall default-drops inbound and (stock) opens only port 36000. Open our port 22 too.
# Insert at the top so it precedes the DROP policy. Runtime only: a reboot restores the stock firewall.
FW_ERR=$(/usr/sbin/iptables -I INPUT -p tcp --dport 22 -j ACCEPT 2>&1)

sleep 2
IP=$(ifconfig wlan0 2>/dev/null | sed -n 's/.*inet addr:\([0-9.]*\).*/\1/p')

# Also write the outcome to the stick, since the on-screen dialog is brief and easy to miss.
RESULT="$MYDIR/SSH-RESULT.txt"
{
    echo "date: $(date 2>/dev/null)"
    echo "data_persist: $DP"
    echo "sshd pidfile: $( [ -f /tmp/car-ssh.pid ] && cat /tmp/car-ssh.pid || echo none )"
    echo "sshd running: $( [ -f /tmp/car-ssh.pid ] && kill -0 "$(cat /tmp/car-ssh.pid)" 2>/dev/null && echo yes || echo no )"
    echo "wlan0 ip: ${IP:-none}"
    echo
    echo "--- ifconfig wlan0 ---"; ifconfig wlan0 2>&1
    echo "--- all interfaces ---"; ifconfig 2>&1 | sed -n 's/^\([a-z0-9]*\) .*/\1/p'
    echo "--- ssh on :22 listening? ---"; netstat -ltn 2>/dev/null | grep -E ':22 ' || echo "(:22 not listed)"
    echo "--- sshd -t (config validation) ---"; echo "${SSHD_TEST:-ok}"
    echo "--- sshd start output ---"; echo "${START_ERR:-ok}"
    echo "--- sshd binary version ---"; /usr/sbin/sshd -? 2>&1 | head -2
    echo "--- open port 22 in firewall ---"; echo "${FW_ERR:-ok}"
    echo "--- iptables INPUT chain ---"; /usr/sbin/iptables -L INPUT -n 2>&1
    echo "--- connect with ---"; echo "ssh cmu@${IP:-<car-ip>} -p 22"
} > "$RESULT" 2>&1
sync

if [ -f /tmp/car-ssh.pid ] && kill -0 "$(cat /tmp/car-ssh.pid)" 2>/dev/null; then
    if [ -n "$IP" ]; then
        say "SSH READY   ssh cmu@$IP -p 22"
    else
        say "SSH up, no Wi-Fi IP yet. Join a network, then read SSH-RESULT.txt on the stick."
    fi
else
    say "sshd did NOT start. See SSH-RESULT.txt on the stick. Nothing persistent changed."
fi
sleep 30
exit 0
