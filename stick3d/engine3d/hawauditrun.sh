cd "$(dirname "$0")"; export CHROMIUM_PATH=/opt/pw-browsers/chromium; rm -f out/hawaudit_*.json
for i in 0 1 2 3; do a=$((i*443)); b=$((a+442)); [ $b -gt 1767 ] && b=1767; node hawaudit.mjs $a-$b ${1:-3} $((8300+i)) > out/hau$i.log 2>&1 & done; wait
