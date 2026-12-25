#!/bin/bash
set -eu -o pipefail
cd "$(dirname "$0")/.."
root=$PWD
tmp=$(mktemp -d)
g++ -O2 -std=c++17 cinema/render.cpp -o "$tmp/render"
cd "$tmp"
python3 - "$root/public/" <<'PY'
from PIL import Image
import sys
for out,name in zip(['earth','cloud','saturn','moon','sky','ring'],['earth_daymap.jpg','earth_clouds.jpg','saturn.jpg','moon.jpg','milky8.jpg','ring.png']):
 im=Image.open(sys.argv[1]+name)
 if out=='ring': im=im.getchannel('A')
 open(out,'wb').write(im.convert('RGB').tobytes())
PY
for size in "1920 1080 wide" "900 1600 tall";do
 set -- $size
 ./render "$1" "$2" | ffmpeg -v error -f rawvideo -pix_fmt rgb24 -s "$1x$2" -r 24 -i - -an -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -movflags +faststart -y "$root/public/intro-$3.mp4"
done
