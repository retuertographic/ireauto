"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import type { Img } from "@/lib/ireauto/types";

export function DiviGallery({ images, className }: { images: Img[]; className?: string }) {
  const [i, setI] = useState(0);
  const list = images.filter((x) => x?.src);
  if (!list.length) return null;
  const n = list.length;
  return (
    <div className={`${className ?? ""} dv-gallery-slider`}>
      <img src={list[i].src} alt={list[i].alt || `Vehículo de ocasión ${i + 1}`} loading="lazy" />
      {n > 1 && (
        <>
          <button type="button" className="dv-slider-arrow dv-prev" onClick={() => setI((i - 1 + n) % n)} aria-label="Anterior">‹</button>
          <button type="button" className="dv-slider-arrow dv-next" onClick={() => setI((i + 1) % n)} aria-label="Siguiente">›</button>
        </>
      )}
    </div>
  );
}
