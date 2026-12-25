#!/usr/bin/env bash
# Usage: bash finish.sh "Title" <short|long> <fps> [audio_file]
set -e
TITLE="${1:-roblox-video}"
MODE="${2:-short}"
FPS="${3:-30}"
AUDIO="${4:-mix_raw.wav}"
mkdir -p out
SAFE="${TITLE// /-}"
OUT="out/${SAFE}.mp4"

# Normalize audio to -14 LUFS / -1 dBTP
if [ -f "$AUDIO" ]; then
  I=$(ffmpeg -i "$AUDIO" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
  GAIN=$(python3 -c "print(round(-14 - (${I:-"-14"}), 2))")
  ffmpeg -v error -y -i "$AUDIO" -af "volume=${GAIN}dB,alimiter=limit=0.891:level=disabled:attack=5:release=50" -ar 48000 -ac 2 out/mix.wav
  AMAP="-i out/mix.wav -map 0:v:0 -map 1:a:0 -c:a aac -b:a 192k -shortest"
else
  AMAP="-an"
fi

if [ "$MODE" = "short" ]; then
  VF="scale=1080:1920:flags=lanczos"
else
  VF="scale=1920:1080:flags=lanczos"
fi

# shellcheck disable=SC2086
ffmpeg -v error -y -framerate "$FPS" -i frames/f%05d.jpg $AMAP -vf "$VF" \
  -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -movflags +faststart "$OUT"

ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,r_frame_rate -of compact "$OUT"
echo "--- QA freeze/black check ---"
ffmpeg -nostats -i "$OUT" -vf "freezedetect=n=0.0005:d=1.0,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -v error -y -i "$OUT" -vf "fps=1/3,scale=240:-1,tile=4x4" -frames:v 1 out/qa_sheet.jpg || true
echo "EXPORTED: $OUT"
