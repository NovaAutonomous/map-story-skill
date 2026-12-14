#!/bin/zsh
# render.sh -> renders/<slug>-vN.mp4, then a loudness-normalised copy in out/<slug>-vN.mp4.
# Waits for any other render (one heavy job at a time), 2 workers, GPU.
cd ${0:A:h}
SLUG=$(python3 -c "import json;print(json.load(open('story.json'))['slug'])")
while pgrep -f "hyperframes render" >/dev/null || pgrep -x ffmpeg >/dev/null; do echo "busy, waiting 30 s"; sleep 30; done
mkdir -p renders .tmp; N=1; while [ -e "renders/$SLUG-v$N.mp4" ]; do N=$((N+1)); done
TMPDIR=$PWD/.tmp npx hyperframes render --workers 2 --browser-gpu -o renders/$SLUG-v$N.mp4 . > .tmp/render-v$N.log 2>&1; rc=$?
[ $rc -ne 0 ] && { tail -20 .tmp/render-v$N.log; exit 1; }
D=out; mkdir -p $D
ffmpeg -hide_banner -loglevel error -y -i renders/$SLUG-v$N.mp4 -c:v copy -af "loudnorm=I=-14.5:TP=-1.5:LRA=8" -ar 48000 -c:a aac -b:a 192k "$D/$SLUG-v$N.mp4"
ffmpeg -hide_banner -nostats -i "$D/$SLUG-v$N.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I:|Peak:)" | tr -s ' '
echo "$D/$SLUG-v$N.mp4"
