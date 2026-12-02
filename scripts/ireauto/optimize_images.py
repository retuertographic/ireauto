#!/usr/bin/env python3
"""Create WebP versions of the copied images (originals are kept untouched).

For every .jpg/.jpeg/.png in public/sites/ireauto/uploads it writes:
  <name>.webp       max 1920 px wide, quality 74 (desktop)
  <name>-m.webp     max 800 px wide, quality 70 (phones), only when the image is wider than 800 px
A version is kept only when it is at least 10 % smaller than the original.
The content loader (src/lib/ireauto/content.ts) swaps image URLs to these files when they exist.

Usage: python3 scripts/ireauto/optimize_images.py [uploads_dir]
"""
import os, sys
from PIL import Image

root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sites', 'ireauto', 'uploads')
saved = before = after = 0
for name in sorted(os.listdir(root)):
    base, ext = os.path.splitext(name)
    if ext.lower() not in ('.jpg', '.jpeg', '.png') or base.endswith('-m'):
        continue
    src = os.path.join(root, name)
    size0 = os.path.getsize(src)
    try:
        im = Image.open(src)
        im.load()
    except Exception as e:
        print('skip', name, e)
        continue
    keep_alpha = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    im = im.convert('RGBA' if keep_alpha else 'RGB')
    for suffix, maxw, q in (('', 1920, 74), ('-m', 800, 70)):
        if suffix == '-m' and im.width <= 800:
            continue
        out = os.path.join(root, base + suffix + '.webp')
        x = im
        if x.width > maxw:
            x = x.resize((maxw, round(x.height * maxw / x.width)), Image.LANCZOS)
        x.save(out, 'WEBP', quality=q, method=6)
        if os.path.getsize(out) > size0 * 0.9:
            os.remove(out)
        elif suffix == '':
            before += size0
            after += os.path.getsize(out)
            saved += 1
print(f'{saved} imágenes convertidas: {before / 1048576:.1f} MB -> {after / 1048576:.1f} MB')
