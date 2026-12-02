/* eslint-disable @next/next/no-img-element -- content images are copied 1:1 from the source CMS with intrinsic sizes */
import type { CSSProperties, ReactNode } from "react";
import { preload } from "react-dom";
import type { Btn, Column, Img, Module, PageContent, Row, Section } from "@/lib/ireauto/types";
import { bgStyle, cssVars, fluid, font, padY, typoVars } from "@/lib/ireauto/style";
import { DiviSlider } from "./Slider";
import { DiviGallery } from "./Gallery";
import { ContactForm } from "./ContactForm";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");
const vis = (o: { hideD?: boolean; hideM?: boolean }) => cx(o.hideD && "dv-hide-d", o.hideM && "dv-hide-m");

function Rich({ html, className, style }: { html?: string; className?: string; style?: CSSProperties }) {
  if (!html) return null;
  const tag = html.match(/<(h[1-6])[\s>]/)?.[1];
  return <div className={cx("dv-rich", tag && `dv-h-${tag}`, className)} style={style} dangerouslySetInnerHTML={{ __html: html }} />;
}

const frameStyle = (f?: Img["frame"]): CSSProperties | undefined =>
  f ? { border: f.border, padding: f.padding, backgroundColor: f.bg, boxShadow: f.shadow, borderRadius: f.radius, boxSizing: "border-box" } : undefined;

const isExternal = (href?: string | null) => !!href && /^https?:\/\//.test(href) && !href.includes("ireauto.es/");

export function DiviButton({ b, className }: { b: Btn; className?: string }) {
  if (!b?.text) return null;
  const style = cssVars({
    "--b-bg": b.bg && b.bg !== "rgba(0, 0, 0, 0)" ? b.bg : "transparent",
    "--b-c": b.color,
    "--b-bc": b.border,
    "--b-bw": b.borderWidth && parseFloat(b.borderWidth) > 6 ? "6px" : b.borderWidth,
    "--b-r": b.radius,
    "--b-ff": font(b.fontFamily),
    "--b-fs": b.fontSize,
    "--b-ls": b.letterSpacing && parseFloat(b.letterSpacing) > 4 ? "4px" : b.letterSpacing,
  });
  return (
    <a href={b.href || "#"} className={cx("dv-btn", className)} style={style} {...(isExternal(b.href) ? { target: "_blank", rel: "noopener" } : {})}>
      {b.text}
    </a>
  );
}

function ModuleView({ m, prio = false }: { m: Module; prio?: boolean }) {
  const load = prio ? ({ loading: "eager", fetchPriority: "high" } as const) : ({ loading: "lazy" } as const);
  const vars = { ...typoVars("h", m.h), ...typoVars("p", m.p) };
  const box: CSSProperties = {
    ...bgStyle(m.bg, m.bgImage),
    ...cssVars(vars),
    ...cssVars({ "--ta": m.p?.textAlign || m.h?.textAlign || m.align, "--tam": m.p?.textAlignM || m.h?.textAlignM }),
    color: m.p?.color || m.color,
    ...cssVars({ "--mp": m.padding, "--mpm": m.paddingM ?? m.padding }),
    border: m.border,
    filter: m.filter,
    mixBlendMode: m.blend as CSSProperties["mixBlendMode"],
    maxWidth: m.maxWidth,
    minHeight: m.hD && m.bgImage ? fluid(m.hD, m.hM || m.hD) : undefined,
  };
  const cls = cx("dv-mod", `dv-${m.type}`, vis(m), m.bg && "dv-has-bg", !!m.hD && !!m.bgImage && "dv-tall");
  const btn = typeof m.button === "object" ? m.button : undefined;

  switch (m.type) {
    case "text":
    case "code":
      return <Rich html={m.html} className={cls} style={box} />;
    case "image": {
      if (!m.image?.src) return null;
      const im = <img src={m.image.src} srcSet={m.image.srcM ? `${m.image.srcM} 800w, ${m.image.src} 1920w` : undefined} sizes={m.image.srcM ? "(max-width: 767px) 100vw, 60vw" : undefined} alt={m.image.alt || ""} width={m.image.w || undefined} height={m.image.h || undefined} {...load} decoding="async" style={frameStyle(m.image.frame)} />;
      const iw = m.wD && m.wD < 1400 ? fluid(m.wD, m.wM && m.wM > 0 ? Math.min(m.wM, 360) : m.wD) : undefined;
      return <div className={cls} style={{ ...box, ...cssVars({ "--iw": iw }) }}>{m.href ? <a href={m.href}>{im}</a> : im}</div>;
    }
    case "button":
      return btn ? (
        <div className={cls} style={{ textAlign: (btn.align as CSSProperties["textAlign"]) || m.align as CSSProperties["textAlign"] }}>
          <DiviButton b={btn} />
        </div>
      ) : null;
    case "promo":
      return (
        <div className={cls} style={box}>
          <Rich html={m.html} />
          {btn && <div className="dv-promo-btn"><DiviButton b={btn} /></div>}
        </div>
      );
    case "blurb": {
      const imgEl = m.image?.src ? <img src={m.image.src} srcSet={m.image.srcM ? `${m.image.srcM} 800w, ${m.image.src} 1920w` : undefined} sizes={m.image.srcM ? "(max-width: 767px) 100vw, 33vw" : undefined} alt={m.image.alt || m.title || ""} {...load} decoding="async" width={m.image.w || undefined} height={m.image.h || undefined} style={frameStyle(m.image.frame)} /> : null;
      return (
        <div className={cx(cls, m.imgPos === "left" && "dv-blurb-left")} style={box}>
          {imgEl && <div className="dv-blurb-img">{m.href ? <a href={m.href}>{imgEl}</a> : imgEl}</div>}
          <div className="dv-blurb-body">
            {m.title && <h4 className="dv-blurb-title">{m.href ? <a href={m.href}>{m.title}</a> : m.title}</h4>}
            <Rich html={m.html} />
          </div>
        </div>
      );
    }
    case "testimonial":
      return (
        <figure className={cls} style={box}>
          {m.portrait && <img className="dv-portrait" src={m.portrait} alt="" loading="lazy" />}
          <Rich html={m.html} />
          {m.author && <figcaption><strong>{m.author}</strong>{m.meta && <span> {m.meta}</span>}</figcaption>}
        </figure>
      );
    case "header": {
      const hv = { ...typoVars("h", m.h1), "--sub-fs": fluid(m.sub?.fontSize, m.sub?.fontSizeM), "--sub-c": m.sub?.color };
      return (
        <div className={cls} style={{ ...bgStyle(m.bg, m.bgImage), ...cssVars(hv), minHeight: fluid(m.height, m.heightM), textAlign: m.align as CSSProperties["textAlign"] }}>
          {m.overlay && m.overlay !== "rgba(0, 0, 0, 0)" && <span className="dv-overlay" style={{ background: m.overlay }} />}
          <div className="dv-header-inner">
            {m.logo?.src && <img className="dv-header-logo" src={m.logo.src} alt={m.logo.alt || ""} />}
            {m.title && <h2 className="dv-header-title">{m.title}</h2>}
            {m.subtitle && <p className="dv-header-sub">{m.subtitle}</p>}
            <Rich html={m.html} className="dv-header-content" />
            {m.buttons?.length ? <div className="dv-header-btns">{m.buttons.map((b, i) => <DiviButton key={i} b={b} />)}</div> : null}
          </div>
        </div>
      );
    }
    case "slider": {
      // Preload the first slide's background (usually the page's LCP image) for the device that shows this slider.
      const first = m.slides?.[0]?.bgImage;
      const media = m.hideD ? "(max-width: 980px)" : m.hideM ? "(min-width: 981px)" : undefined;
      const href = prio && first ? ((m.hideD ? first.cssM ?? first.css : first.css).match(/url\("([^"]+)"\)/)?.[1]) : undefined;
      if (href) preload(href, { as: "image", fetchPriority: "high", ...(media ? { media } : {}) });
      return <DiviSlider className={cls} slides={m.slides || []} height={fluid(m.height, m.heightM)} overlay={m.slideOverlay} text={m.p} />;
    }
    case "gallery":
      return <DiviGallery className={cls} images={m.images || []} />;
    case "form":
      return <ContactForm className={cls} style={box} title={m.title} fields={m.fields || []} submit={typeof m.button === "string" ? m.button : "Enviar"} />;
    case "posts": {
      const ps = m.postsStyle;
      if (!ps) {
        return (
          <div className={cx(cls, "dv-posts-cards")}>
            {(m.posts || []).map((p) => (
              <article key={p.href} className="dv-post-card">
                {p.image?.src && <a href={p.href}><img src={p.image.src} alt={p.image.alt || p.title} loading="lazy" /></a>}
                <h2><a href={p.href}>{p.title}</a></h2>
                {p.meta && <p className="dv-post-meta">{p.meta}</p>}
                {p.excerpt && p.excerpt !== p.meta && <p>{p.excerpt.replace(p.meta || "", "").trim()}</p>}
              </article>
            ))}
          </div>
        );
      }
      const pv = cssVars({
        ...typoVars("pt", ps.title),
        ...typoVars("pm", ps.meta),
        ...typoVars("pe", ps.excerpt),
        ...typoVars("pr", ps.more),
        "--p-gap": ps.gap,
        "--p-apad": ps.articlePadding,
        "--p-cols": ps.columns ? String(ps.columns) : undefined,
      });
      return (
        <div className={cx(cls, "dv-blog", `dv-blog-${ps.layout}`)} style={pv}>
          {(m.posts || []).map((p) => (
            <article key={p.href} className="dv-blog-post">
              {p.image?.src && (
                <a href={p.href} className="dv-blog-img">
                  <img src={p.image.src} srcSet={p.image.srcM ? `${p.image.srcM} 800w, ${p.image.src} 1920w` : undefined} sizes={p.image.srcM ? "(max-width: 767px) 100vw, 50vw" : undefined} alt={p.image.alt || p.title} width={p.image.w || undefined} height={p.image.h || undefined} {...load} />
                </a>
              )}
              <h2 className="dv-blog-title"><a href={p.href}>{p.title}</a></h2>
              {p.metaHtml && <p className="dv-blog-meta" dangerouslySetInnerHTML={{ __html: p.metaHtml }} />}
              {p.excerpt && <div className="dv-blog-excerpt"><p>{p.excerpt}</p></div>}
              {p.more && <a href={p.href} className="dv-blog-more">{p.more}</a>}
            </article>
          ))}
        </div>
      );
    }
    case "inner":
      return (
        <div className={cx("dv-inner", vis(m))}>
          {(m.cols || []).map((c, i) => (
            <div key={i} className="dv-col" style={{ "--frac": c.frac } as CSSProperties}>
              {c.modules.map((x, j) => <ModuleView key={j} m={x} prio={prio} />)}
            </div>
          ))}
        </div>
      );
    case "divider":
      return <hr className={cls} />;
    default:
      return <Rich html={m.html} className={cx(cls, m.type === "et_pb_menu" && "dv-menu")} style={box} />;
  }
}

function ColumnView({ c, prio }: { c: Column; prio?: boolean }) {
  return (
    <div className={cx("dv-col", vis(c), c.bg && "dv-has-bg")} style={{ ...bgStyle(c.bg, c.bgImage), "--cp": c.padding, "--cpm": c.paddingM, border: c.border, boxShadow: c.shadow, justifyContent: c.justify, "--frac": c.frac } as CSSProperties}>
      {c.modules.map((m, i) => <ModuleView key={i} m={m} prio={prio} />)}
    </div>
  );
}

function RowView({ r, prio }: { r: Row; prio?: boolean }) {
  const full = r.width >= 1400;
  const n = r.cols.filter((c) => !c.hideD).length;
  return (
    <div
      className={cx("dv-row", full ? "dv-row-full" : "dv-row-boxed", vis(r), `dv-cols-${Math.min(n, 4)}`, r.offset && `dv-row-offset-${r.offset}`)}
      style={{ ...bgStyle(r.bg, r.bgImage), ...padY(r.padD, r.padM), border: r.border, "--row-max": `${full ? 1440 : r.width}px`, "--pl": r.padX?.[0], "--pr": r.padX?.[1] } as CSSProperties}
    >
      {r.cols.map((c, i) => <ColumnView key={i} c={c} prio={prio} />)}
    </div>
  );
}

const validId = (id: string) => /^[a-z0-9][\w-]*$/i.test(id) && !/^(menu-item|_wpnonce|post-\d|legal$|organizativa$)/.test(id);

const firstUrl = (css?: string) => css?.match(/url\("([^"]+)"\)/)?.[1];

/** Preload the first background image a phone / a desktop will see in this section (often the LCP element). */
function preloadSectionBackground(s: Section) {
  const layers: { bg?: Section["bgImage"]; hideD?: boolean; hideM?: boolean }[] = [{ bg: s.bgImage, hideD: s.hideD, hideM: s.hideM }];
  for (const m of s.modules ?? []) layers.push({ bg: m.bgImage, hideD: s.hideD || m.hideD, hideM: s.hideM || m.hideM });
  for (const r of s.rows) {
    layers.push({ bg: r.bgImage, hideD: s.hideD || r.hideD, hideM: s.hideM || r.hideM });
    for (const c of r.cols) {
      layers.push({ bg: c.bgImage, hideD: s.hideD || r.hideD || c.hideD, hideM: s.hideM || r.hideM || c.hideM });
      for (const m of c.modules) layers.push({ bg: m.bgImage, hideD: s.hideD || r.hideD || c.hideD || m.hideD, hideM: s.hideM || r.hideM || c.hideM || m.hideM });
    }
  }
  const mobile = layers.find((l) => l.bg && !l.hideM && firstUrl(l.bg.cssM ?? l.bg.css));
  const desktop = layers.find((l) => l.bg && !l.hideD && firstUrl(l.bg.css));
  const m = mobile && firstUrl(mobile.bg!.cssM ?? mobile.bg!.css);
  const d = desktop && firstUrl(desktop.bg!.css);
  if (m && m === d) preload(m, { as: "image", fetchPriority: "high" });
  else {
    if (m) preload(m, { as: "image", fetchPriority: "high", media: "(max-width: 767px)" });
    if (d) preload(d, { as: "image", fetchPriority: "high", media: "(min-width: 768px)" });
  }
}

export function SectionView({ s, seen, prio = false }: { s: Section; seen: Set<string>; prio?: boolean }) {
  if (prio) preloadSectionBackground(s);
  const ids = (s.anchors || []).filter((id) => validId(id) && !seen.has(id) && (seen.add(id), true));
  const [first, ...rest] = ids;
  return (
    <section id={first} className={cx("dv-section", s.fullwidth && "dv-fullwidth", vis(s))} style={{ ...bgStyle(s.bg, s.bgImage), ...padY(s.padD, s.padM) }}>
      {rest.map((id) => <span key={id} id={id} className="dv-anchor" />)}
      {s.modules?.map((m, i) => <ModuleView key={i} m={m} prio={prio} />)}
      {s.rows.map((r, i) => <RowView key={i} r={r} prio={prio} />)}
    </section>
  );
}

/** Renders every section of a copied page; `inject` lets routes insert extra sections (e.g. online reception) after an index. */
export function DiviPage({ page, inject }: { page: PageContent; inject?: Record<number, ReactNode> }) {
  const seen = new Set<string>();
  return (
    <>
      {inject?.[-1]}
      {page.sections.map((s, i) => (
        <div key={i} className="contents">
          <SectionView s={s} seen={seen} prio={i < 3} />
          {inject?.[i]}
        </div>
      ))}
    </>
  );
}
