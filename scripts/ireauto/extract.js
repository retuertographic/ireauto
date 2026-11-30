// Extract Divi page structure with computed styles into JSON.
const { chromium } = require('playwright');
const fs = require('fs');

const pages = process.argv.slice(3);
const outDir = process.argv[2];

function extractor() {
  const abs = (u) => { try { return new URL(u, location.href).href; } catch { return u; } };
  const cs = (el) => getComputedStyle(el);
  const visible = (el) => { const s = cs(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && (r.height > 0 || r.width > 0); };
  const bgImg = (el) => {
    const s = cs(el); let b = s.backgroundImage;
    const p = el.querySelector(':scope > .et_parallax_bg_wrap .et_parallax_bg, :scope > .et_parallax_bg');
    if ((!b || b === 'none') && p) b = cs(p).backgroundImage;
    const m = b && b.match(/url\("?([^")]+)"?\)/);
    const g = b && b.includes('gradient') ? b : null;
    return { url: m ? m[1] : null, gradient: g, size: s.backgroundSize, position: s.backgroundPosition };
  };
  const txt = (el) => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const typo = (el) => { if (!el) return null; const s = cs(el); return { fontFamily: s.fontFamily.split(',')[0].replace(/["']/g, ''), fontSize: s.fontSize, fontWeight: s.fontWeight, color: s.color, lineHeight: s.lineHeight, textTransform: s.textTransform, letterSpacing: s.letterSpacing, textAlign: s.textAlign }; };
  const cleanHtml = (el) => {
    if (!el) return '';
    const c = el.cloneNode(true);
    c.querySelectorAll('script,style,noscript').forEach(n => n.remove());
    c.querySelectorAll('*').forEach(n => {
      for (const a of [...n.attributes]) {
        if (['href', 'src', 'alt', 'target', 'title', 'colspan', 'rowspan', 'width', 'height'].includes(a.name)) continue;
        if (a.name === 'style' && /text-align|color/.test(a.value)) continue;
        n.removeAttribute(a.name);
      }
      if (n.hasAttribute('href')) n.setAttribute('href', abs(n.getAttribute('href')));
      if (n.hasAttribute('src')) n.setAttribute('src', abs(n.getAttribute('src')));
    });
    return c.innerHTML.replace(/\s+\n/g, '\n').trim();
  };
  const btn = (a) => { if (!a) return null; const s = cs(a); return { text: txt(a), href: a.href, bg: s.backgroundColor, color: s.color, border: s.borderTopColor, borderWidth: s.borderTopWidth, radius: s.borderTopLeftRadius, fontFamily: s.fontFamily.split(',')[0].replace(/["']/g, ''), fontSize: s.fontSize, letterSpacing: s.letterSpacing, align: cs(a.parentElement).textAlign }; };
  const wrapStyle = (w) => { if (!w) return null; const s = cs(w); return { border: s.borderTopWidth !== '0px' ? `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` : null, padding: s.padding !== '0px' ? s.padding : null, bg: s.backgroundColor, shadow: s.boxShadow !== 'none' ? s.boxShadow : null, radius: s.borderTopLeftRadius !== '0px' ? s.borderTopLeftRadius : null }; };
  const img = (i) => i ? { wrap: wrapStyle(i.closest('.et_pb_image_wrap')) || wrapStyle(i), src: abs(i.currentSrc || i.src), alt: i.alt || '', w: i.naturalWidth, h: i.naturalHeight, dw: Math.round(i.getBoundingClientRect().width) } : null;
  const heading = (el) => el && el.querySelector('h1,h2,h3,h4,h5,h6');

  function module(m) {
    const cl = [...m.classList];
    const type = (cl.find(c => /^et_pb_[a-z_]+$/.test(c) && !['et_pb_module', 'et_pb_bg_layout_light', 'et_pb_bg_layout_dark', 'et_pb_with_border', 'et_pb_text_align_left', 'et_pb_text_align_center', 'et_pb_text_align_right', 'et_pb_recaptcha_enabled', 'et_pb_with_background', 'et_pb_section_parallax'].includes(c) && !c.startsWith('et_pb_text_align') && !c.startsWith('et_pb_bg_layout')) || 'unknown');
    const s = cs(m);
    const base = { type, hgt: Math.round(m.getBoundingClientRect().height), filter: s.filter !== 'none' ? s.filter : null, blend: s.mixBlendMode !== 'normal' ? s.mixBlendMode : null, opacity: s.opacity !== '1' ? s.opacity : null, vis: visible(m), bg: s.backgroundColor, bgImage: bgImg(m), color: s.color, align: s.textAlign, padding: s.padding, border: s.borderTopWidth !== '0px' ? `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` : null, maxWidth: s.maxWidth, width: Math.round(m.getBoundingClientRect().width), h: typo(heading(m)), p: typo(m.querySelector('p') || m) };
    if (type === 'et_pb_button_module_wrapper' || type === 'et_pb_button') {
      const a = m.matches('a') ? m : m.querySelector('a.et_pb_button'); return { ...base, type: 'button', button: btn(a) };
    }
    if (type === 'et_pb_text') return { ...base, type: 'text', html: cleanHtml(m.querySelector('.et_pb_text_inner') || m) };
    if (type === 'et_pb_image') { const a = m.querySelector('a'); return { ...base, type: 'image', image: img(m.querySelector('img')), href: a ? a.href : null }; }
    if (type === 'et_pb_code') return { ...base, type: 'code', html: cleanHtml(m.querySelector('.et_pb_code_inner') || m) };
    if (type === 'et_pb_blurb') {
      const ic = m.querySelector('.et-pb-icon'); const a = m.querySelector('.et_pb_module_header a, .et_pb_main_blurb_image a');
      return { ...base, type: 'blurb', image: img(m.querySelector('.et_pb_main_blurb_image img')), icon: ic ? { ch: ic.textContent, color: cs(ic).color, size: cs(ic).fontSize } : null, title: txt(m.querySelector('.et_pb_module_header')), href: a ? a.href : null, html: cleanHtml(m.querySelector('.et_pb_blurb_description')), imgPos: m.classList.contains('et_pb_blurb_position_left') ? 'left' : 'top' };
    }
    if (type === 'et_pb_promo') {
      return { ...base, type: 'promo', title: txt(m.querySelector('.et_pb_module_header')), html: cleanHtml(m.querySelector('.et_pb_promo_description > div, .et_pb_promo_description')), button: btn(m.querySelector('a.et_pb_promo_button, a.et_pb_button')) };
    }
    if (type === 'et_pb_testimonial') {
      const pi = m.querySelector('.et_pb_testimonial_portrait'); const pm = pi && cs(pi).backgroundImage.match(/url\("?([^")]+)"?\)/);
      return { ...base, type: 'testimonial', html: cleanHtml(m.querySelector('.et_pb_testimonial_content')), author: txt(m.querySelector('.et_pb_testimonial_author')), meta: txt(m.querySelector('.et_pb_testimonial_meta')).replace(txt(m.querySelector('.et_pb_testimonial_author')), '').trim(), portrait: pm ? pm[1] : null };
    }
    if (type === 'et_pb_fullwidth_header') {
      return { ...base, type: 'header', title: txt(m.querySelector('.et_pb_module_header')), subtitle: txt(m.querySelector('.et_pb_fullwidth_header_subhead')), html: cleanHtml(m.querySelector('.et_pb_header_content_wrapper')), logo: img(m.querySelector('.header-logo, .header-content img')), buttons: [...m.querySelectorAll('a.et_pb_button')].map(btn), height: Math.round(m.getBoundingClientRect().height), overlay: m.querySelector('.et_pb_fullwidth_header_overlay') ? cs(m.querySelector('.et_pb_fullwidth_header_overlay')).backgroundColor : null, h1: typo(m.querySelector('.et_pb_module_header')), sub: typo(m.querySelector('.et_pb_fullwidth_header_subhead')) };
    }
    if (type === 'et_pb_slider' || type === 'et_pb_post_slider' || type === 'et_pb_fullwidth_slider') {
      return { ...base, type: 'slider', height: Math.round(m.getBoundingClientRect().height), slides: [...m.querySelectorAll('.et_pb_slide')].map(sl => ({ bgImage: bgImg(sl), bg: cs(sl).backgroundColor, title: txt(sl.querySelector('.et_pb_slide_title')), titleTypo: typo(sl.querySelector('.et_pb_slide_title')), html: cleanHtml(sl.querySelector('.et_pb_slide_content')), image: img(sl.querySelector('.et_pb_slide_image img')), button: btn(sl.querySelector('a.et_pb_more_button, a.et_pb_button')), href: (sl.querySelector('.et_pb_slide_title a') || {}).href || null })) };
    }
    if (type === 'et_pb_gallery') return { ...base, type: 'gallery', images: [...m.querySelectorAll('.et_pb_gallery_item img')].map(img), links: [...m.querySelectorAll('.et_pb_gallery_item a')].map(a=>a.href) };
    if (type === 'et_pb_contact_form' || type === 'et_pb_contact_form_container') {
      return { ...base, type: 'form', title: txt(m.querySelector('.et_pb_contact_main_title')), fields: [...m.querySelectorAll('.et_pb_contact_field')].map(f => { const i = f.querySelector('input,textarea,select'); return i ? { tag: i.tagName.toLowerCase(), type: i.type, name: i.name, placeholder: i.placeholder || txt(f.querySelector('label')), half: f.classList.contains('et_pb_contact_field_half'), label: txt(f.querySelector('.et_pb_contact_field_options_title, label')), options: i.tagName==='SELECT'?[...i.options].map(o=>o.text):[...f.querySelectorAll('input[type=checkbox],input[type=radio]')].map(x=>x.value) } : null; }).filter(Boolean), text: cleanHtml(m.querySelector('.et_pb_contact_main_title')?.parentElement?.querySelector('p')), button: txt(m.querySelector('.et_pb_contact_submit')) };
    }
    if (type === 'et_pb_posts' || type === 'et_pb_blog') {
      return { ...base, type: 'posts', posts: [...m.querySelectorAll('article')].map(a => ({ title: txt(a.querySelector('.entry-title')), href: (a.querySelector('.entry-title a') || {}).href, image: img(a.querySelector('img')), excerpt: txt(a.querySelector('.post-content, .post-content-inner')), meta: txt(a.querySelector('.post-meta')) })) };
    }
    if (type === 'et_pb_divider') return { ...base, type: 'divider' };
    return { ...base, html: cleanHtml(m) };
  }

  const root = document.querySelector('#main-content .et-l--post .et_builder_inner_content') || document.querySelector('#main-content .entry-content') || document.querySelector('#main-content');
  const out = { title: document.title, description: (document.querySelector('meta[name=description]') || {}).content || '', sections: [] };
  const article = document.querySelector('#main-content article');
  const postTitle = document.querySelector('#main-content .entry-title, #main-content .et_pb_post_title');
  out.isPost = !!document.querySelector('body.single-post');
  out.isArchive = !!document.querySelector('body.archive');
  if (out.isArchive) {
    out.archiveTitle = txt(document.querySelector('.page-title, h1'));
    out.archivePosts = [...document.querySelectorAll('#left-area article')].map(a => ({ title: txt(a.querySelector('.entry-title')), href: (a.querySelector('.entry-title a') || {}).href, image: img(a.querySelector('img')), excerpt: txt(a.querySelector('p, .post-content')), meta: txt(a.querySelector('.post-meta')) }));
  }
  if (out.isPost) {
    out.postTitle = txt(postTitle); out.postMeta = txt(document.querySelector('.post-meta'));
    out.featured = img(document.querySelector('.et_post_meta_wrapper img'));
  }
  const secs = root ? root.querySelectorAll(':scope > .et_pb_section') : [];
  secs.forEach((sec, si) => {
    const s = cs(sec);
    const S = { idx: si, cls: [...sec.classList].find(c => /^et_pb_section_\d+$/.test(c)), vis: visible(sec), fullwidth: sec.classList.contains('et_pb_fullwidth_section'), bg: s.backgroundColor, bgImage: bgImg(sec), padding: [s.paddingTop, s.paddingBottom], height: Math.round(sec.getBoundingClientRect().height), rows: [] };
    if (S.fullwidth) { S.modules = [...sec.querySelectorAll(':scope > .et_pb_module')].map(module); }
    sec.querySelectorAll(':scope > .et_pb_row, :scope > .et_pb_row_inner').forEach(row => {
      const rs = cs(row); const rw = row.getBoundingClientRect().width;
      const R = { vis: visible(row), width: Math.round(rw), padX: [rs.paddingLeft, rs.paddingRight], x: Math.round(row.getBoundingClientRect().left), maxWidth: rs.maxWidth, bg: rs.backgroundColor, bgImage: bgImg(row), padding: [rs.paddingTop, rs.paddingBottom], cols: [] };
      row.querySelectorAll(':scope > .et_pb_column').forEach(col => {
        const c = cs(col);
        const C = { frac: rw ? +(col.getBoundingClientRect().width / rw).toFixed(3) : 1, vis: visible(col), bg: c.backgroundColor, bgImage: bgImg(col), padding: c.padding, border: c.borderTopWidth !== '0px' ? `${c.borderTopWidth} ${c.borderTopStyle} ${c.borderTopColor}` : null, shadow: c.boxShadow !== 'none' ? c.boxShadow : null, justify: c.justifyContent, modules: [] };
        col.querySelectorAll(':scope > .et_pb_module, :scope > .et_pb_row_inner').forEach(m => {
          if (m.classList.contains('et_pb_row_inner')) {
            C.modules.push({ type: 'inner', cols: [...m.querySelectorAll(':scope > .et_pb_column')].map(ic => ({ frac: +(ic.getBoundingClientRect().width / m.getBoundingClientRect().width).toFixed(3), modules: [...ic.querySelectorAll(':scope > .et_pb_module')].map(module) })) });
          } else C.modules.push(module(m));
        });
        R.cols.push(C);
      });
      S.rows.push(R);
    });
    out.sections.push(S);
  });
  if (!secs.length && article) out.fallbackHtml = cleanHtml(article.querySelector('.entry-content') || article);
  return out;
}

(async () => {
  let b = await chromium.launch();
  for (const slug of pages) {
   for (let attempt = 0; attempt < 3; attempt++) {
   try {
    const url = 'https://ireauto.es/' + (slug === 'home' ? '' : slug + '/');
    const res = {};
    for (const [k, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      if (!b.isConnected()) b = await chromium.launch();
      const p = await b.newPage({ viewport: { width: w, height: h } });
      await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
      for (let y = 0; y < 25000; y += 700) { await p.mouse.wheel(0, 700); await p.waitForTimeout(60); }
      await p.waitForTimeout(1200);
      res[k] = await p.evaluate(extractor);
      await p.close();
    }
    fs.writeFileSync(`${outDir}/${slug}.json`, JSON.stringify(res, null, 1));
    console.log(slug, res.desktop.sections.length, res.mobile.sections.length);
    break;
   } catch (e) { console.log('retry', slug, e.message.split('\n')[0]); }
   }
  }
  await b.close();
})();
