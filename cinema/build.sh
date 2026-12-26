#!/bin/bash
set -eo pipefail
mkdir -p /tmp/vlogo
if [[ "$1" != --encoded-models ]];then
curl -fLs https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits -o /tmp/wmap
blender -b -t 2 --python cinema/universe.py
blender -b -t 2 --python cinema/logo.py
fi
g++ -O3 -ffast-math cinema/project.cpp -o /tmp/project
render(){
 /tmp/project "$1" "$2" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s "$1x$2" -r 24 -i - -framerate 24 -i /tmp/vlogo/%04d.png -filter_complex "[1:v]scale=$3:$3,format=rgba,fade=t=in:st=0:d=0.28:alpha=1,setpts=PTS+150[mark];[0:v][mark]overlay=(W-w)/2:(H-h)/2:enable='gte(n,150)',format=yuv420p" -an -frames:v 192 -c:v libx264 -preset veryfast -threads 2 -crf 18 -maxrate 10M -bufsize 12M -movflags faststart public/intro-$4.mp4
}
render 1920 1080 820 wide
render 1080 1920 820 tall
