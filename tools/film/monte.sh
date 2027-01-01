#!/bin/sh
# Monte le film : sh tools/film/monte.sh <dossier des images> <son.wav> <titre.png> <sortie.mp4>
# L'image, puis le son, puis les deux ensemble : en une seule passe, cette version de ffmpeg coupe la fin du son.
set -e
ffmpeg -y -loglevel error -i "$2" -af volume=-2dB -c:a aac -b:a 256k "$2.m4a"
ffmpeg -y -loglevel error -framerate 60 -i "$1/%05d.jpg" -framerate 60 -loop 1 -t 36 -i "$3" -filter_complex \
 "[1:v]format=rgba,fade=in:st=32.75:d=0.35:alpha=1,fade=out:st=34.75:d=0.4:alpha=1[t];[0:v][t]overlay=enable='between(t,32.7,35.2)',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" \
 -map "[v]" -frames:v 2160 -c:v libx264 -preset slow -crf 16 -maxrate 24M -bufsize 48M -profile:v high -level 4.2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 "$4.v.mp4"
ffmpeg -y -loglevel error -i "$4.v.mp4" -i "$2.m4a" -map 0:v -map 1:a -c copy -movflags +faststart "$4"
rm "$4.v.mp4"
