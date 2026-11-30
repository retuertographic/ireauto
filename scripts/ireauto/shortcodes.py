#!/usr/bin/env python3
"""Convert raw Divi shortcode content (WP REST API) into the slim page JSON schema.

Used for pages that exist in WordPress but redirect (301) on the live site, so they
cannot be rendered/extracted in a browser: descarbonizar-motor-tenerife, promociones-citroen-tenerife.
Usage: python3 scripts/ireauto/shortcodes.py <rest.json> <slug> <out.json> [post]
"""
import html, json, re, sys
sys.path.insert(0, __import__('os').path.dirname(__file__))

src, slug, out = sys.argv[1:4]
is_post = len(sys.argv) > 4
d = json.load(open(src))
raw = d['content']['rendered']
raw = html.unescape(raw).replace('»', '"').replace('″', '"').replace('«', '"')
raw = re.sub(r'</?p>\s*(?=\[)', '', raw)
raw = re.sub(r'(?<=\])\s*</?p>', '', raw)

TOK = re.compile(r'\[(/?)(et_pb_[a-z_]+)((?:\s+[a-z0-9_]+="[^"]*")*)\s*/?\]', re.S)
ATTR = re.compile(r'([a-z0-9_]+)="([^"]*)"')
FR = {'4_4': 1, '1_2': .47, '1_3': .297, '2_3': .647, '1_4': .2125, '3_4': .7375, '1_5': .16, '2_5': .38, '3_5': .58, '1_6': .13, '5_6': .83}

def up(u):
    m = re.match(r'https?://ireauto\.es/wp-content/uploads/(.+)', u or '')
    return '/sites/ireauto/uploads/' + m.group(1) if m else u

def link(u):
    if not u:
        return u
    if u == 'tel:+922826427':
        return 'tel:+34922826427'
    u = up(u)
    m = re.match(r'https?://ireauto\.es(/.*)?$', u)
    return (m.group(1) or '/') if m else u

nodes, stack = [], [{'children': []}]
pos = 0
for m in TOK.finditer(raw):
    text = raw[pos:m.start()]
    if text.strip() and stack[-1].get('tag'):
        stack[-1].setdefault('content', '')
        stack[-1]['content'] += text
    pos = m.end()
    close, tag, attrs = m.group(1), m.group(2), dict(ATTR.findall(m.group(3)))
    if close:
        while len(stack) > 1:
            n = stack.pop()
            if n['tag'] == tag:
                break
        continue
    n = {'tag': tag, 'attrs': attrs, 'children': []}
    stack[-1]['children'].append(n)
    stack.append(n)

def fixhtml(h):
    h = (h or '').strip()
    h = re.sub(r'(href|src)="([^"]*)"', lambda m: f'{m.group(1)}="{link(m.group(2))}"', h)
    return h

def btn(text, url, color='#ffffff', bg='#c10f1b'):
    return {'text': text, 'href': link(url), 'bg': bg, 'color': color, 'border': bg, 'borderWidth': '2px', 'radius': '0px', 'fontFamily': 'Teko', 'fontSize': '18px', 'letterSpacing': '4px'}

def mod(n):
    a, t, c = n['attrs'], n['tag'], fixhtml(n.get('content'))
    if t == 'et_pb_text':
        return {'type': 'text', 'html': c}
    if t == 'et_pb_image':
        return {'type': 'image', 'image': {'src': up(a.get('src')), 'alt': a.get('alt', '')}, 'href': link(a.get('url'))}
    if t in ('et_pb_button',):
        return {'type': 'button', 'button': btn(a.get('button_text', ''), a.get('button_url'))}
    if t == 'et_pb_blurb':
        return {'type': 'blurb', 'title': a.get('title', ''), 'html': c, 'image': {'src': up(a['image']), 'alt': a.get('alt', '')} if a.get('image') else None, 'href': link(a.get('url'))}
    if t == 'et_pb_cta':
        return {'type': 'promo', 'title': a.get('title', ''), 'html': c, 'button': btn(a['button_text'], a.get('button_url')) if a.get('button_text') else None, 'bg': a.get('background_color')}
    if t == 'et_pb_fullwidth_header':
        bs = [btn(a[k + '_text'], a.get(k + '_url')) for k in ('button_one', 'button_two') if a.get(k + '_text')]
        return {'type': 'header', 'title': a.get('title', '').replace('<br />', ' '), 'subtitle': a.get('subhead', ''), 'html': c, 'buttons': bs, 'bgImage': {'css': f'linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)), url("{up(a["background_image"])}")', 'size': 'cover', 'pos': 'center'} if a.get('background_image') else None, 'height': 520, 'heightM': 420, 'h1': {'fontFamily': 'Ubuntu', 'fontSize': '56px', 'fontSizeM': '30px', 'fontWeight': '700', 'color': '#ffffff'}}
    if t == 'et_pb_testimonial':
        return {'type': 'testimonial', 'html': c, 'author': a.get('author', ''), 'meta': a.get('job_title', ''), 'portrait': up(a.get('portrait_url'))}
    if t in ('et_pb_slider', 'et_pb_fullwidth_slider'):
        return {'type': 'slider', 'height': 520, 'heightM': 420, 'slides': [{'title': s['attrs'].get('heading', ''), 'html': fixhtml(s.get('content')), 'bgImage': {'css': f'url("{up(s["attrs"]["background_image"])}")', 'size': 'cover', 'pos': 'center'} if s['attrs'].get('background_image') else None, 'bg': s['attrs'].get('background_color', '#333b44'), 'button': btn(s['attrs']['button_text'], s['attrs'].get('button_link')) if s['attrs'].get('button_text') else None} for s in n['children']]}
    if t == 'et_pb_code':
        return {'type': 'code', 'html': c}
    if t == 'et_pb_contact_form':
        return {'type': 'form', 'title': a.get('title', ''), 'fields': [{'tag': 'textarea' if f['attrs'].get('field_type') == 'text' else 'input', 'type': 'text', 'name': f['attrs'].get('field_id', ''), 'placeholder': f['attrs'].get('field_title', ''), 'half': f['attrs'].get('fullwidth_field') != 'on'} for f in n['children']], 'button': a.get('submit_button_text', 'Enviar')}
    if t == 'et_pb_divider':
        return {'type': 'divider'}
    return {'type': 'text', 'html': c} if c else None

def clean(o):
    return {k: v for k, v in o.items() if v not in (None, '', [], False)}

page = {'slug': slug, 'title': html.unescape(d['title']['rendered']) + ' - Ireauto 2000', 'description': '', 'legacy': True, 'sections': []}
for s in [x for x in stack[0]['children'] if x['tag'] == 'et_pb_section']:
    a = s['attrs']
    if a.get('disabled_on', '').startswith('on|on|on'):
        continue
    S = {'padD': ['54px', '54px'], 'padM': ['40px', '40px'], 'rows': []}
    if a.get('background_color'):
        S['bg'] = a['background_color']
    if a.get('background_image'):
        S['bgImage'] = {'css': f'url("{up(a["background_image"])}")', 'size': 'cover', 'pos': 'center'}
    if a.get('fullwidth') == 'on':
        S['fullwidth'] = True
        S['padD'] = S['padM'] = ['0px', '0px']
        S['modules'] = [clean(m) for m in (mod(x) for x in s['children']) if m]
    for r in [x for x in s['children'] if x['tag'] == 'et_pb_row']:
        cols = []
        for c in [x for x in r['children'] if x['tag'] == 'et_pb_column']:
            mods = []
            for x in c['children']:
                if x['tag'] == 'et_pb_row_inner':
                    mods.append({'type': 'inner', 'cols': [{'frac': FR.get(ic['attrs'].get('type'), 1), 'modules': [clean(m) for m in (mod(y) for y in ic['children']) if m]} for ic in x['children']]})
                else:
                    m = mod(x)
                    if m:
                        mods.append(clean(m))
            cols.append({'frac': FR.get(c['attrs'].get('type'), 1), 'modules': mods})
        S['rows'].append({'width': 1080, 'cols': cols})
    page['sections'].append(S)
if is_post:
    page['post'] = {'title': html.unescape(d['title']['rendered']), 'meta': 'por Ireauto | ' + d.get('date', '')[:10]}
json.dump(page, open(out, 'w'), ensure_ascii=False, indent=1)
print(slug, len(page['sections']))
