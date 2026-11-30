#!/usr/bin/env python3
"""Blog page (/blog/) fixes applied after transform.py.

The generic extractor records Divi blog modules as plain post lists. This script adds the
layout and typography of each module as measured on https://ireauto.es/blog/ (1440px and
390px), turns the raw "blog grid" HTML into a posts module, and adds what the generic
extraction missed (slider overlay, button visibility per device, bordered row).

Usage: python3 scripts/ireauto/patch_blog.py src/content/ireauto/blog.json
"""
import json, sys

path = sys.argv[1]
d = json.load(open(path))
S = d['sections']

POSTS = {
    'adblue': {'title': 'Consejos Adblue Taller Diesel Tenerife', 'href': '/consejos-adblue-taller-diesel-tenerife/',
               'cats': '<a href="/consejos-taller/" rel="tag">Consejos Taller</a>',
               'img': 'consejos-taller-deposito-adblue-vehiculos-diesel-tenerife'},
    'mixto': {'title': '¿Cómo pasar un vehículo de Mixto a Turismo?', 'href': '/pasar-vehiculo-mixto-a-turismo-tenerife/',
              'cats': '<a href="/citroen-tenerife/" rel="tag">Citroën Tenerife</a>, <a href="/consejos-taller/" rel="tag">Consejos Taller</a>',
              'img': 'Cambio-Citroen-Berlingo-de-vehiculo-mixto-a-turismo-en-Tenerife'},
    'descarb': {'title': 'Descarbonizar el motor de tu coche en Tenerife', 'href': '/descarbonizar-motor-tenerife/',
                'cats': '<a href="/consejos-taller/" rel="tag">Consejos Taller</a>',
                'img': 'Descarbonizar-motor-Tenerife'},
}
EXC_SHORT = {
    'adblue': '¿Qué es el AdBlue? El AdBlue es un aditivo introducido a partir de 2014 buscando mejorar la...',
    'mixto': 'Matricular un vehículo como Mixto puede tener ventajas en el mismo momento de la compra. Pero...',
    'descarb': '¿Por qué deberías descarbonizar el motor de tu coche? Seguro que tu coche te encanta, un...',
}
EXC_LONG = {
    'adblue': '¿Qué es el AdBlue? El AdBlue es un aditivo introducido a partir de 2014 buscando mejorar la eficiencia y reducir las emisiones contaminantes de los...',
    'mixto': 'Matricular un vehículo como Mixto puede tener ventajas en el mismo momento de la compra. Pero después te puedes encontrar con imprevistos, excesivas...',
    'descarb': '¿Por qué deberías descarbonizar el motor de tu coche? Seguro que tu coche te encanta, un día lo elegiste entre decenas de opciones. Quieres llevar...',
}
UP = '/sites/ireauto/uploads/'


def post(key, excerpt=None, image=None, meta=False, more=None):
    p = POSTS[key]
    o = {'title': p['title'], 'href': p['href']}
    if image:
        o['image'] = image
    if meta:
        o['metaHtml'] = p['cats']
    if excerpt:
        o['excerpt'] = excerpt
    if more:
        o['more'] = more
    return o


def t(ff, fs, fw, c, tt=None, fsm=None, lh=None):
    o = {'fontFamily': ff, 'fontSize': fs, 'fontWeight': fw, 'color': c}
    if tt:
        o['textTransform'] = tt
    if fsm:
        o['fontSizeM'] = fsm
    if lh:
        o['lineHeight'] = lh
    return o


def find(mods, typ):
    return [m for m in mods if m.get('type') == typ]


# --- Section 0: "BLOG" header, red promo + text list (left), featured post (right)
row = S[0]['rows'][1]
left = find(row['cols'][0]['modules'], 'posts')[0]
left['posts'] = [post('adblue', EXC_SHORT['adblue'].replace('mejorar la...', 'mejorar la...')), post('mixto', EXC_SHORT['mixto'])]
left['postsStyle'] = {'layout': 'list', 'gap': '60px',
                      'title': t('Ubuntu', '18px', '700', 'rgb(51, 51, 51)', fsm='16px'),
                      'excerpt': t('Roboto', '14px', '300', 'rgb(28, 27, 26)')}
right = find(row['cols'][1]['modules'], 'posts')[0]
right['posts'] = [post('descarb', EXC_LONG['descarb'], image={'src': UP + 'Descarbonizar-motor-Tenerife-980x551.jpg', 'alt': POSTS['descarb']['title'], 'w': 980, 'h': 551}, meta=True, more='leer más')]
right['postsStyle'] = {'layout': 'featured',
                       'title': t('Open Sans', '40px', '500', 'rgb(51, 51, 51)', 'uppercase', fsm='20px'),
                       'meta': t('Merriweather', '16px', '500', 'rgb(233, 69, 88)'),
                       'excerpt': t('Roboto', '16px', '300', 'rgb(28, 27, 26)'),
                       'more': t('Roboto', '16px', '300', 'rgb(193, 15, 27)')}

# --- Section 1 (dark): blog grid, post slider + side list
dark = S[1]
grid_mod = dark['rows'][0]['cols'][0]['modules'][0]
grid_mod.clear()
grid_mod.update({
    'type': 'posts',
    'posts': [post(k, EXC_LONG[k], image={'src': UP + POSTS[k]['img'] + '-400x250.jpg', 'alt': POSTS[k]['title'], 'w': 400, 'h': 250}, meta=True)
              for k in ('adblue', 'mixto', 'descarb')],
    'postsStyle': {'layout': 'grid', 'columns': 3, 'gap': '30px', 'articlePadding': '19px',
                   'title': t('Oswald', '20px', '500', 'rgb(255, 255, 255)', 'uppercase', fsm='18px'),
                   'meta': t('Merriweather', '14px', '500', 'rgb(233, 69, 88)'),
                   'excerpt': t('Open Sans', '14px', '600', 'rgba(255, 255, 255, 0.6)')},
})
slider = find(dark['rows'][1]['cols'][0]['modules'], 'slider')[0]
slider['slideOverlay'] = 'rgba(27, 29, 32, 0.82)'
slider['p'] = t('Merriweather', '13px', '400', 'rgb(233, 69, 88)')
for s in slider['slides']:
    s['titleTypo'] = {**(s.get('titleTypo') or {}), 'fontFamily': 'Oswald', 'fontSize': '46px', 'fontSizeM': '26px',
                      'fontWeight': '500', 'color': 'rgb(255, 255, 255)', 'textTransform': 'uppercase', 'textAlign': 'center'}
side = find(dark['rows'][1]['cols'][1]['modules'], 'posts')[0]
side['posts'] = [post(k, EXC_SHORT[k]) for k in ('adblue', 'mixto', 'descarb')]
side['postsStyle'] = {'layout': 'list', 'gap': '40px',
                      'title': t('Oswald', '20px', '500', 'rgb(255, 255, 255)', 'uppercase', fsm='18px'),
                      'excerpt': t('Open Sans', '14px', '600', 'rgba(255, 255, 255, 0.6)')}

# --- Section 2: "VISITANOS" bordered box; one button per device (as on the live site)
vis_row = S[2]['rows'][0]
vis_row['border'] = '1px solid rgb(27, 29, 32)'
buttons = find(vis_row['cols'][0]['modules'], 'button')
if len(buttons) == 2:
    buttons[0]['hideD'] = True   # "home ireauto" shows on phones only
    buttons[1]['hideM'] = True   # "home ireauto 2000" shows on desktop only
for col in S[2]['rows'][1]['cols']:
    col['bg'] = 'rgb(255, 255, 255)'

json.dump(d, open(path, 'w'), ensure_ascii=False, indent=1)
print('blog patched')
