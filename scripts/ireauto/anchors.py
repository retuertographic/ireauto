#!/usr/bin/env python3
"""Copy section/element ids (in-page anchors such as #contacto, #cita-taller) from the saved
live HTML into the transformed page JSON.

Usage: python3 scripts/ireauto/anchors.py <raw_json_dir> <saved_html_dir> src/content/ireauto
"""
import glob, json, os, sys
from bs4 import BeautifulSoup

RAW, HTML, OUT = sys.argv[1:4]
for f in glob.glob(os.path.join(OUT, '*.json')):
    slug = os.path.basename(f)[:-5]
    h = os.path.join(HTML, slug + '.html')
    r = os.path.join(RAW, slug + '.json')
    if slug.startswith('_') or not os.path.exists(h) or not os.path.exists(r):
        continue
    root = BeautifulSoup(open(h).read(), 'lxml').select_one('#main-content .et-l--post .et_builder_inner_content')
    if not root:
        continue
    secs = root.find_all('div', class_='et_pb_section', recursive=False)
    d, raw = json.load(open(f)), json.load(open(r))
    if d.get('legacy'):
        continue
    kept = [i for i, x in enumerate(raw['desktop']['sections']) if x['vis'] or (i < len(raw['mobile']['sections']) and raw['mobile']['sections'][i]['vis'])]
    for j, i in enumerate(kept):
        if i >= len(secs) or j >= len(d['sections']):
            break
        ids = [e['id'] for e in [secs[i]] + secs[i].find_all(id=True) if e.get('id') and e['id'] != 'menu' and not e['id'].startswith('et_')]
        if ids:
            d['sections'][j]['anchors'] = ids
    json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
print('anchors ok')
