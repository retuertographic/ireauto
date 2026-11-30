#!/usr/bin/env python3
"""Convert raw Divi extraction (desktop + mobile JSON) into slim page content JSON.

Usage: python3 scripts/ireauto/transform.py <raw_json_dir> src/content/ireauto
- merges desktop/mobile visibility into hideD / hideM flags
- keeps desktop + mobile font sizes / paddings for fluid typography
- rewrites ireauto.es uploads to /sites/ireauto/uploads and internal links to local routes
- fixes broken links/phones detected on the live site (documented in docs/INFORME-MEJORAS.md)
"""
import json, os, re, sys

RAW, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
UP_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sites', 'ireauto', 'uploads')

LOCAL_SLUGS = set(f[:-5] for f in os.listdir(RAW) if f.endswith('.json'))
LOCAL_SLUGS |= {'descarbonizar-motor-tenerife', 'promociones-citroen-tenerife', 'recepcion-online'}

# Link fixes for broken targets on the live site
LINK_FIXES = {
    'https://ireauto.es/promociones-taller': '/#promociones',
    'https://ireauto.es/promociones-taller/': '/#promociones',
    'https://ireauto.es/instalacion-homologacion-bola-remolque-tenerife/': '/taller-multimarca-tenerife/',
    'https://ireauto.es/wp-content/uploads/Desempeno-ambiental-Ireauto-2026.pdfhttps://ireauto.es/desempeno-ambiental/': '/desempeno-ambiental/',
    'tel:+32552235064': 'tel:+34922235064',
    'tel:34235064': 'tel:+34922235064',
    'tel:+3492210599': 'tel:+34922100599',
    'https://ireauto.es/#tallerire': '/#tallerire',
    # pages that 301-redirect to the home page on the live site
    'https://ireauto.es/aire-acondicionado-coche-tenerife/': '/taller-multimarca-tenerife/#aire-acondicionado',
    'https://ireauto.es/descarbonizacion-motor-promo-taller-ireauto-tenerife/': '/reparacion-inyectores-diesel-tenerife/#descarbonizacion-motor',
    'https://ireauto.es/promo-cambio-de-aceite-y-filtro-tenerife/': '/#promociones-taller',
    'https://ireauto.es/author/ireauto/': '/blog/',
    'tel:+922826427': 'tel:+34922826427',
}
missing_assets = set()


def fix_url(u):
    if not isinstance(u, str):
        return u
    u = u.strip()
    for k, v in LINK_FIXES.items():
        if u == k:
            return v
    m = re.match(r'^tel:(\d{9,})$', u)
    if m and not u.startswith('tel:+'):
        n = m.group(1)
        return 'tel:+' + (n if n.startswith('34') and len(n) == 11 else '34' + n[-9:])
    m = re.match(r'^https?://(?:www\.)?ireauto\.es/wp-content/uploads/(.+)$', u)
    if m:
        p = m.group(1).split('?')[0]
        if not os.path.exists(os.path.join(UP_DIR, p)):
            missing_assets.add(u)
            return u
        return '/sites/ireauto/uploads/' + p
    m = re.match(r'^https?://(?:www\.)?ireauto\.es(/[^?#]*)?(\?[^#]*)?(#.*)?$', u)
    if m:
        path = m.group(1) or '/'
        slug = path.strip('/')
        if slug == '' or slug in LOCAL_SLUGS or slug.startswith('wp-content') is False:
            if slug and not path.endswith('/') and '.' not in slug:
                path += '/'
            return path + (m.group(3) or '')
    return u


# Spelling fixes for typos found on the live site (listed in the improvement report)
TEXT_FIXES = {
    'vehíuclo': 'vehículo',
    'Regalmento': 'Reglamento',
    'respuestos': 'repuestos',
    'Ireauto 200, S.L.U': 'Ireauto 2000, S.L.U',
}


def fix_html(h):
    if not h:
        return h
    for k, v in TEXT_FIXES.items():
        h = h.replace(k, v)
    h = re.sub(r'(href|src)="([^"]*)"', lambda m: f'{m.group(1)}="{fix_url(m.group(2))}"', h)
    h = re.sub(r'url\(&quot;([^&]*)&quot;\)', lambda m: f'url(&quot;{fix_url(m.group(1))}&quot;)', h)
    h = re.sub(r'<p>\s*(&nbsp;)?\s*</p>', '', h)
    return h


def fix_bg(b):
    if not b:
        return None
    css = b.get('gradient') or (f'url("{b["url"]}")' if b.get('url') else None)
    if not css:
        return None
    css = re.sub(r'url\("([^"]+)"\)', lambda m: f'url("{fix_url(m.group(1))}")', css)
    return {'css': css, 'size': b.get('size'), 'pos': b.get('position')}


def transparent(c):
    return (not c) or c in ('rgba(0, 0, 0, 0)',)


def typo(d, m):
    if not d:
        return None
    t = {k: d[k] for k in ('fontFamily', 'fontSize', 'fontWeight', 'color', 'textTransform', 'letterSpacing', 'lineHeight', 'textAlign') if d.get(k)}
    if t.get('textAlign') in ('start', 'left'):
        t['textAlign'] = 'left'
    if m and m.get('textAlign') and m['textAlign'] != d.get('textAlign'):
        t['textAlignM'] = 'left' if m['textAlign'] == 'start' else m['textAlign']
    if m and m.get('fontSize') and m['fontSize'] != d.get('fontSize'):
        t['fontSizeM'] = m['fontSize']
        if m.get('lineHeight'):
            t['lineHeightM'] = m['lineHeight']
    return t


def fix_btn(b):
    if not b:
        return None
    b = dict(b)
    b['href'] = fix_url(b.get('href'))
    return b


def fix_img(i):
    if not i:
        return None
    o = {'src': fix_url(i['src']), 'alt': i.get('alt', ''), 'w': i.get('w') or None, 'h': i.get('h') or None}
    w = i.get('wrap') or {}
    frame = {k: v for k, v in w.items() if v and not (k == 'bg' and v == 'rgba(0, 0, 0, 0)')}
    if frame:
        o['frame'] = frame
    return o


def module(d, m):
    m = m or {}
    t = d['type']
    o = {'type': t, 'hideD': not d.get('vis', True), 'hideM': not m.get('vis', True)}
    if not transparent(d.get('bg')):
        o['bg'] = d['bg']
    bg = fix_bg(d.get('bgImage'))
    if bg:
        o['bgImage'] = bg
    o['align'] = d.get('align')
    o['color'] = d.get('color')
    if d.get('padding') and d['padding'] != '0px':
        o['padding'] = d['padding']
    if m.get('padding') and m['padding'] != d.get('padding'):
        o['paddingM'] = m['padding']
    if (o.get('bgImage') or o.get('bg')) and t in ('promo', 'text', 'blurb') and d.get('hgt'):
        o['hD'] = d.get('hgt')
        o['hM'] = m.get('hgt')
    if t == 'image':
        o['wD'] = d.get('width')
        o['wM'] = m.get('width')
    if d.get('border'):
        o['border'] = d['border']
    for k in ('filter', 'blend'):
        if d.get(k):
            o[k] = d[k]
    if d.get('maxWidth') and d['maxWidth'] not in ('none', '100%'):
        o['maxWidth'] = d['maxWidth']
    o['h'] = typo(d.get('h'), m.get('h'))
    o['p'] = typo(d.get('p'), m.get('p'))
    for k in ('html', 'title', 'subtitle', 'author', 'meta', 'icon', 'imgPos', 'text'):
        if d.get(k):
            o[k] = fix_html(d[k]) if k in ('html', 'text') else d[k]
    for k in ('href', 'portrait'):
        if d.get(k):
            o[k] = fix_url(d[k])
    if d.get('image'):
        o['image'] = fix_img(d['image'])
    if d.get('button') and isinstance(d['button'], dict):
        o['button'] = fix_btn(d['button'])
    if d.get('buttons'):
        o['buttons'] = [fix_btn(b) for b in d['buttons'] if b]
    if t == 'header':
        o['height'] = d.get('height')
        o['heightM'] = m.get('height')
        o['logo'] = fix_img(d.get('logo'))
        o['overlay'] = d.get('overlay')
        o['h1'] = typo(d.get('h1'), m.get('h1'))
        o['sub'] = typo(d.get('sub'), m.get('sub'))
    if t == 'slider':
        o['height'] = d.get('height')
        o['heightM'] = m.get('height')
        o['slides'] = [{**s, 'bgImage': fix_bg(s.get('bgImage')), 'html': fix_html(s.get('html')), 'button': fix_btn(s.get('button')), 'image': fix_img(s.get('image')), 'href': fix_url(s.get('href'))} for s in d.get('slides', [])]
    if t == 'gallery':
        o['images'] = [fix_img(i) for i in d.get('images', []) if i]
    if t == 'form':
        o['fields'] = d.get('fields', [])
        o['button'] = d.get('button') if isinstance(d.get('button'), str) else 'Enviar'
    if t == 'posts':
        o['posts'] = [{**p, 'href': fix_url(p.get('href')), 'image': fix_img(p.get('image'))} for p in d.get('posts', [])]
    if t == 'inner':
        mc = m.get('cols') or []
        o['cols'] = [{'frac': c.get('frac') or 1, 'modules': [module(x, (mc[i]['modules'][j] if i < len(mc) and j < len(mc[i]['modules']) else None)) for j, x in enumerate(c['modules'])]} for i, c in enumerate(d['cols'])]
    return {k: v for k, v in o.items() if v not in (None, '', False, [])}


def page(slug, raw):
    D, M = raw['desktop'], raw['mobile']
    out = {'slug': slug, 'title': D['title'], 'description': D.get('description', ''), 'sections': []}
    if D.get('isPost'):
        out['post'] = {'title': D.get('postTitle'), 'meta': D.get('postMeta'), 'featured': fix_img(D.get('featured'))}
    if D.get('isArchive'):
        out['archive'] = {'posts': [{**p, 'href': fix_url(p['href']), 'image': fix_img(p.get('image'))} for p in D.get('archivePosts', [])]}
    if D.get('fallbackHtml'):
        out['html'] = fix_html(D['fallbackHtml'])
    for si, s in enumerate(D['sections']):
        ms = M['sections'][si] if si < len(M['sections']) else {}
        if not s['vis'] and not ms.get('vis'):
            continue
        S = {'hideD': not s['vis'], 'hideM': not ms.get('vis', True), 'fullwidth': s.get('fullwidth'), 'padD': s['padding'], 'padM': ms.get('padding')}
        if not transparent(s['bg']):
            S['bg'] = s['bg']
        bg = fix_bg(s['bgImage'])
        if bg:
            S['bgImage'] = bg
        if s.get('modules'):
            mm = ms.get('modules') or []
            S['modules'] = [module(x, mm[i] if i < len(mm) else None) for i, x in enumerate(s['modules'])]
        rows = []
        for ri, r in enumerate(s['rows']):
            mr = (ms.get('rows') or [])[ri] if ri < len(ms.get('rows') or []) else {}
            R = {'hideD': not r['vis'], 'hideM': not mr.get('vis', True), 'width': r['width'], 'padD': r['padding'], 'padM': mr.get('padding')}
            if r.get('padX') and any(v not in ('0px', None) for v in r['padX']):
                R['padX'] = r['padX']
            if r.get('x') is not None and r['width'] < 1400 and r['width'] > 1100 and abs(r['x'] - (1440 - r['width']) / 2) > 40:
                R['offset'] = 'left' if r['x'] < (1440 - r['width']) / 2 else 'right'
            if not transparent(r['bg']):
                R['bg'] = r['bg']
            bg = fix_bg(r.get('bgImage'))
            if bg:
                R['bgImage'] = bg
            cols = []
            # column fractions were measured against the padded row box; make them relative to the content box
            padsum = sum(float(v.replace('px', '') or 0) for v in (r.get('padX') or []) if v and v.endswith('px'))
            scale = r['width'] / (r['width'] - padsum) if r['width'] and padsum and r['width'] > padsum else 1
            for ci, c in enumerate(r['cols']):
                mc = (mr.get('cols') or [])[ci] if ci < len(mr.get('cols') or []) else {}
                C = {'frac': round(min(1, c['frac'] * scale), 3), 'hideD': not c['vis'], 'hideM': not mc.get('vis', True)}
                if not transparent(c['bg']):
                    C['bg'] = c['bg']
                bg = fix_bg(c.get('bgImage'))
                if bg:
                    C['bgImage'] = bg
                if c.get('padding') and c['padding'] != '0px':
                    C['padding'] = c['padding']
                    C['paddingM'] = mc.get('padding') or '0px'
                for k in ('border', 'shadow'):
                    if c.get(k):
                        C[k] = c[k]
                if c.get('justify') in ('center', 'flex-end'):
                    C['justify'] = c['justify']
                mmods = mc.get('modules') or []
                C['modules'] = [module(x, mmods[j] if j < len(mmods) else None) for j, x in enumerate(c['modules'])]
                cols.append({k: v for k, v in C.items() if v not in (None, False)})
            R['cols'] = cols
            rows.append({k: v for k, v in R.items() if v not in (None, False)})
        S['rows'] = rows
        out['sections'].append({k: v for k, v in S.items() if v not in (None, False)})
    return out


index = []
for f in sorted(os.listdir(RAW)):
    if not f.endswith('.json'):
        continue
    slug = f[:-5]
    p = page(slug, json.load(open(os.path.join(RAW, f))))
    json.dump(p, open(os.path.join(OUT, f), 'w'), ensure_ascii=False, indent=1)
    index.append({'slug': slug, 'title': p['title']})
    print(slug, len(p['sections']))
json.dump(index, open(os.path.join(OUT, '_index.json'), 'w'), ensure_ascii=False, indent=1)
if missing_assets:
    print('MISSING ASSETS:', len(missing_assets))
    for u in sorted(missing_assets):
        print('  ', u)
