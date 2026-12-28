"""Renders the office to pixel art: docs/assets/office/{back,mid,seats,front}-{day,dusk,night}.png.
Needs Node with Playwright and Chromium, and Pillow. Run after changing floor.js: python3 tools/office/render.py
Prints the scene box; home.js carries the same numbers in BOX."""
import pathlib, subprocess, tempfile
from PIL import Image

here = pathlib.Path(__file__).resolve().parent
out = here.parent.parent / 'docs/assets/office'
out.mkdir(parents=True, exist_ok=True)
SCALE = 0.6  # art pixels per scene unit

with tempfile.TemporaryDirectory() as tmp:
    print(subprocess.run(['node', here / 'shoot.js', tmp, str(SCALE)], check=True, capture_output=True, text=True).stdout.strip())
    for f in sorted(pathlib.Path(tmp).glob('*.png')):
        im = Image.open(f).convert('RGBA')
        if f.name.startswith('back'):  # solid or empty, never in between, on a limited palette
            a = im.getchannel('A').point(lambda v: 255 if v > 127 else 0)
            im = im.convert('RGB').quantize(110, dither=Image.Dither.NONE).convert('RGBA')
            im.putalpha(a)
        im = im.quantize(200, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        im.save(out / f.name, optimize=True)
        print(f.name, im.size, (out / f.name).stat().st_size)
