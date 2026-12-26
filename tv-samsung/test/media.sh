#!/bin/bash
# Pliki do testów: film.mkv i film.mp4 z 2 ścieżkami dźwięku i 24 napisami (mp4 ma spis ścieżek na końcu pliku).
cd "$(dirname "$0")" && mkdir -p media && cd media
[ -f film.mp4 ] && exit 0
printf '1\n00:00:01,000 --> 00:00:50,000\nPrzykładowy napis\n' > a.srt
IN="-f lavfi -i testsrc2=s=1920x804:d=60:r=5 -f lavfi -i sine=d=60 -f lavfi -i sine=f=600:d=60"; MAP="-map 0 -map 1 -map 2"; META="-metadata:s:a:0 language=pol -metadata:s:a:1 language=eng"
i=0; for l in pol eng ara ger fre spa ita por rus ukr tur dut swe nor dan fin cze hun rum gre heb chi jpn pol; do IN="$IN -i a.srt"; MAP="$MAP -map $((i+3))"; META="$META -metadata:s:s:$i language=$l"; i=$((i+1)); done
V="-c:v libx264 -preset ultrafast -crf 35 -pix_fmt yuv420p -c:a aac"
ffmpeg -loglevel error -y $IN $MAP $META -metadata:s:s:23 title="Dla niesłyszących" $V -c:s srt film.mkv
ffmpeg -loglevel error -y $IN $MAP $META $V -c:s mov_text film.mp4
rm a.srt
