#!/usr/bin/env bash
# Hero boomerang: 2.4 s of the C43 interior clip (8.9-11.3 s), cropped above its caption,
# played forward then reversed, 25% slower, silent, 720 px. Usage: bash tools/hero-video.sh <source.mp4>
# FFMPEG defaults to the copy that ships with Python's imageio-ffmpeg.
set -euo pipefail
SRC="$1"
FF="${FFMPEG:-$(python -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')}"
G='[0:v]trim=start=8.9:end=11.3,setpts=PTS-STARTPTS,crop=1080:1320:0:120,scale=720:-2,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0,setpts=1.25*PTS,fps=30[v]'
"$FF" -v error -y -i "$SRC" -filter_complex "$G" -map "[v]" -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart public/video/hero-c43.mp4
"$FF" -v error -y -i "$SRC" -filter_complex "$G" -map "[v]" -an -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 -deadline good -cpu-used 2 public/video/hero-c43.webm
"$FF" -v error -y -ss 8.9 -i "$SRC" -frames:v 1 -vf "crop=1080:1320:0:120,scale=720:-2" -c:v libwebp -quality 72 public/img/hero-c43-poster.webp
ls -la public/video public/img/hero-c43-poster.webp
