#!/bin/bash
set -eo pipefail
python3 cinema/fx.py
g++ -O3 -ffast-math cinema/cosmos.cpp -o /tmp/cosmos
render(){
 /tmp/cosmos "$1" "$2" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s "$1x$2" -r 24 -i - -i /tmp/burst.wav -c:v libx264 -preset veryfast -threads 2 -crf 21 -maxrate 7M -bufsize 9M -pix_fmt yuv420p -c:a aac -movflags faststart "public/intro-$3.mp4"
}
render 1600 900 wide
render 810 1440 tall
