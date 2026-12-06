cd "$(dirname "$0")"; export CHROMIUM_PATH=/opt/pw-browsers/chromium; rm -f out/oxaudit_*.json
for i in 0 1 2 3; do a=$((i*280)); b=$((a+279)); [ $b -gt 1118 ] && b=1118; node oxaudit.mjs $a-$b ${1:-3} $((8320+i)) > out/oxau$i.log 2>&1 & done; wait
