#!/bin/sh
# Rebuilds the icons and the social preview from favicon.svg and og.html with headless Edge + Pillow.
# Needs the repo served on port 5230:  py -m http.server 5230 --bind 127.0.0.1
# Edge writes its screenshot a moment after it exits, hence the waits.
cd "$(dirname "$0")/../.." || exit 1
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
R="$(pwd -W 2>/dev/null || pwd)"
shot(){ "$E" --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 --force-device-scale-factor=1 \
  --virtual-time-budget=4000 --window-size="$1" --screenshot="$R/$2" "http://127.0.0.1:5230/$3"; }
shot 512,512 icon-512.png "tools/render/icon.html?fill=1"
# icon-maskable-512.png (80%) and the -82- files stay as they are for phones holding an older manifest; the manifest names the 88% ones
shot 512,512 icon-maskable-88-512.png "tools/render/icon.html?safe=1"
shot 512,512 tools/render/clear-512.png "tools/render/icon.html"
shot 1200,630 og-image.png "tools/render/og.html"
sleep 4
py - <<'PY'
from PIL import Image
fill = Image.open('icon-512.png').convert('RGB')
# icon-192.png and icon-512.png (full size) stay for phones holding an older manifest; the manifest names the 88% ones
safe = Image.open('icon-maskable-88-512.png').convert('RGB')
safe.save('icon-88-512.png', optimize=True)
safe.resize((192, 192), Image.LANCZOS).save('icon-88-192.png', optimize=True)
fill.resize((180, 180), Image.LANCZOS).save('apple-touch-icon.png', optimize=True)
clear = Image.open('tools/render/clear-512.png').convert('RGBA')
ims = [clear.resize((s, s), Image.LANCZOS) for s in (48, 32, 16)]
ims[0].save('favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)], append_images=ims[1:])
Image.open('og-image.png').convert('RGB').save('og-image.jpg', quality=88, optimize=True, progressive=True)
PY
rm -f tools/render/clear-512.png og-image.png
