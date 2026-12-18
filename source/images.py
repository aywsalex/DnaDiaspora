"""Photo pipeline. Put photos in src/photos named by slot key (e.g. hero.jpg, diaspora.jpg, warehouses.jpg).
Produces responsive WebP files in <out>/assets/img and a manifest the page builder reads.
Usage: python3 images.py <outDir>"""
import json, sys, pathlib
from PIL import Image, ImageOps

SLOTS = ['hero', 'diaspora', 'commercial', 'corporate', 'acquire', 'manage', 'care', 'works', 'showrooms', 'retail-offices',
         'warehouses', 'industrial', 'expat-housing', 'relocation', 'corporate-leases', 'market-entry',
         'sourcing', 'about', 'tangier', 'tanger-med', 'free-zone', 'automotive-city', 'tetouan', 'tetouan-shore', 'north-coast']
WIDTHS = {'hero': [640, 828, 1024, 1600], 'about': [640, 1024, 1600], 'sourcing': [640, 828, 1100]}
DEFAULT_W = [400, 700, 1100]

src = pathlib.Path(__file__).parent / 'photos'
out = pathlib.Path(sys.argv[1]) / 'assets' / 'img'
out.mkdir(parents=True, exist_ok=True)
manifest = {}
for key in SLOTS:
    files = [p for p in src.glob(key + '.*') if p.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')]
    if not files:
        continue
    im = ImageOps.exif_transpose(Image.open(files[0])).convert('RGB')
    widths = [w for w in WIDTHS.get(key, DEFAULT_W) if w <= im.width] or [im.width]
    for w in widths:
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(out / f'{key}-{w}.webp', 'WEBP', quality=78, method=6)
    meta = json.loads((src / (key + '.json')).read_text()) if (src / (key + '.json')).exists() else {}
    manifest[key] = {'w': im.width, 'h': im.height, 'widths': widths, 'credit': meta.get('credit', ''), 'source': meta.get('source', ''), 'license': meta.get('license', ''), 'illustrative': meta.get('illustrative', False), 'alt': meta.get('alt', {}), 'where': meta.get('where', '')}
(out / 'manifest.json').write_text(json.dumps(manifest, indent=1))
print(f'{len(manifest)} of {len(SLOTS)} photo slots filled:', ', '.join(manifest) or 'none')
