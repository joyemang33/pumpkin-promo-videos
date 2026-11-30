#!/bin/bash
# Encode a rendered WebM to the MP4 that X takes (H.264 High, yuv420p, 30 fps, faststart).
# Usage: to_x.sh in.webm out.mp4   (VCODEC=h264_nvenc to use an NVIDIA encoder; the default is libx264)
set -e
VCODEC=${VCODEC:-libx264}
if [ "$VCODEC" = libx264 ]; then Q="-preset slow -crf 18"; else Q="-preset p7 -tune hq -rc vbr -cq 19 -b:v 0 -maxrate 25M -bufsize 50M"; fi
nice -n 19 ffmpeg -hide_banner -loglevel error -y -i "$1" -c:v "$VCODEC" $Q -profile:v high -pix_fmt yuv420p -r 30 -movflags +faststart "$2"
ls -la "$2"
