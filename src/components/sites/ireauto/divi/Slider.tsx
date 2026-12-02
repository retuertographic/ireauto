"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Slide, Typo } from "@/lib/ireauto/types";
import { font, fluid, typoVars } from "@/lib/ireauto/style";

export function DiviSlider({ slides, height, className, overlay, text }: { slides: Slide[]; height?: string; className?: string; overlay?: string; text?: Typo }) {
  const [i, setI] = useState(0);
  // Load a slide's background only when it is shown (or next): the live site's slider did the same.
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- derived from the active index
    setSeen((s) => (s.has(i) && s.has((i + 1) % Math.max(slides.length, 1)) ? s : new Set([...s, i, (i + 1) % Math.max(slides.length, 1)])));
  }, [i, slides.length]);
  const paused = useRef(false);
  const n = slides.length;
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => !paused.current && go(1), 6500);
    return () => clearInterval(t);
  }, [go, n]);

  const touch = useRef<number | null>(null);
  if (!n) return null;

  return (
    <div
      className={`${className ?? ""} dv-slider`}
      style={{ minHeight: height }}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
      aria-roledescription="carrusel"
    >
      {slides.map((s, k) => (
        <div
          key={k}
          className="dv-slide"
          data-active={k === i}
          aria-hidden={k !== i}
          style={{
            backgroundColor: s.bg,
            backgroundImage: seen.has(k) ? s.bgImage?.css : undefined,
            ...(seen.has(k) && s.bgImage?.cssM ? { ["--bgm" as string]: s.bgImage.cssM } : {}),
            backgroundSize: s.bgImage?.size || "cover",
            backgroundPosition: s.bgImage?.pos || "center",
            ...(typoVars("h", s.titleTypo) as object),
            ["--slide-fs" as string]: fluid(s.titleTypo?.fontSize, s.titleTypo?.fontSizeM),
            ["--slide-ta" as string]: s.titleTypo?.textAlign,
            ...(typoVars("p", text) as object),
          }}
        >
          {overlay && <span className="dv-slide-overlay" style={{ background: overlay }} aria-hidden />}
          <div className="dv-slide-inner">
            {s.image?.src && <img className="dv-slide-image" src={s.image.src} alt={s.image.alt || ""} />}
            <div className="dv-slide-desc">
              {s.title && <h2 className="dv-slide-title">{s.href ? <a href={s.href}>{s.title}</a> : s.title}</h2>}
              {s.html && <div className="dv-rich dv-slide-content" dangerouslySetInnerHTML={{ __html: s.html }} />}
              {s.button?.text && (
                <a
                  className={`dv-btn dv-slide-btn${s.button.fontFamily && s.button.fontFamily !== "Teko" ? " dv-btn-plain" : ""}`}
                  href={s.button.href || "#"}
                  style={{
                    ["--b-bg" as string]: s.button.bg,
                    ["--b-c" as string]: s.button.color,
                    ["--b-bc" as string]: s.button.border,
                    ["--b-bw" as string]: s.button.borderWidth,
                    ["--b-r" as string]: s.button.radius,
                    ["--b-ff" as string]: font(s.button.fontFamily),
                    ["--b-fs" as string]: s.button.fontSize,
                    ["--b-ls" as string]: s.button.letterSpacing === "normal" ? "0" : s.button.letterSpacing,
                  }}
                  tabIndex={k === i ? 0 : -1}
                >
                  {s.button.text}
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
      {n > 1 && (
        <>
          <button type="button" className="dv-slider-arrow dv-prev" onClick={() => go(-1)} aria-label="Anterior">‹</button>
          <button type="button" className="dv-slider-arrow dv-next" onClick={() => go(1)} aria-label="Siguiente">›</button>
          <div className="dv-dots">
            {slides.map((_, k) => (
              <button type="button" key={k} data-active={k === i} onClick={() => setI(k)} aria-label={`Diapositiva ${k + 1}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
