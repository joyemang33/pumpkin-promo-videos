#!/bin/bash
# Render a video's picture, synthesize its score from the picture's cues, and mux them into an H.264 + AAC MP4.
# Usage: make.sh video1 SECONDS NAME [FPS]
# By default every step runs here, with `python3` and ffmpeg's libx264. tools/local.env (not in git) may set
# RENDER_HOST and ENCODE_HOST (ssh hosts for the picture and the encoding), PY_RENDER (a Python with Playwright),
# PY_SCORE (a Python with numpy) and VCODEC (for example h264_nvenc).
set -e
V=$(cd "$(dirname "$0")/.." && pwd)
[ -f "$V/tools/local.env" ] && . "$V/tools/local.env"
PY_RENDER=${PY_RENDER:-python3}; PY_SCORE=${PY_SCORE:-python3}; VCODEC=${VCODEC:-libx264}
name=$1; dur=$2; out=$3; fps=${4:-60}
on() { local host=$1; shift; if [ -n "$host" ]; then ssh "$host" "$*" </dev/null; else bash -c "$*"; fi; }
if [ "$VCODEC" = libx264 ]; then Q="-preset slow -crf 18"; else Q="-preset p7 -tune hq -rc vbr -cq 19 -b:v 0 -maxrate 25M -bufsize 50M"; fi
cd "$V" && python3 build.py
mkdir -p "$V/out"
on "$RENDER_HOST" "cd $V && nice -n 19 $PY_RENDER render.py $name 0 $dur out/$out.webm $fps && nice -n 19 $PY_SCORE -I tools/score.py out/$out.cues.json $dur out/$out.wav"
on "$ENCODE_HOST" "cd $V/out && nice -n 19 ffmpeg -hide_banner -loglevel error -y -i $out.webm -i $out.wav -c:v $VCODEC $Q -profile:v high -pix_fmt yuv420p -r $fps -c:a aac -b:a 256k -shortest -movflags +faststart $out.mp4 && ls -la $out.mp4"
