"""Copy each game's real icon (C:/Users/3dgar/<name>/icon-512.png) into icons/<name>.png at 384 px.
The cabinet screens show the icon at up to 170 CSS px, so 384 px stays sharp on 2x screens.
Run again whenever a game changes its icon (Lilac Lantern 18 is due a rebuild):  py tools/sync-icons.py
Needs Pillow (py -m pip install pillow)."""
from pathlib import Path
from PIL import Image

GAMES = ["nightcap-21", "velvet-river-6", "chime-rush-40", "lucky-foil-5", "jade-lattice-9", "lilac-lantern-18", "pebble-tide-3"]
root = Path(__file__).resolve().parent.parent
for g in GAMES:
    src = root.parent / g / "icon-512.png"
    if not src.exists():
        print(f"MISSING {src} (kept the old copy)")
        continue
    dst = root / "icons" / f"{g}.png"
    Image.open(src).convert("RGBA").resize((384, 384), Image.LANCZOS).save(dst, optimize=True)
    print(f"{g}: {dst.stat().st_size // 1024} KB")
