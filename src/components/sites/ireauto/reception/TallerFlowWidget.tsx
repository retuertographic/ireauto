"use client";

import { useEffect, useRef } from "react";
import { SITE } from "@/lib/ireauto/site";

/** Online reception form served by Taller Flow (app.tallerdechapaypintura.com), company "ireauto". */
export const TALLER_FLOW = {
  base: "https://app.tallerdechapaypintura.com",
  widgetKey: "ireauto-recepcion",
};

const MIN_HEIGHT = 720;

/**
 * Embeds the Taller Flow widget iframe directly instead of using widget-loader.js:
 * the official loader sets height = reported + 24px, and the embed page (full-viewport
 * layout) reports the iframe's own height back, so the iframe grows without end.
 * Using the reported height as-is converges to the real content height.
 */
export function TallerFlowWidget() {
  const ref = useRef<HTMLIFrameElement>(null);
  const embedUrl = `${TALLER_FLOW.base}/embed/${TALLER_FLOW.widgetKey}`;

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== TALLER_FLOW.base || ev.source !== ref.current?.contentWindow) return;
      const d = ev.data as { __taller_widget?: boolean; type?: string; height?: number } | null;
      if (!d?.__taller_widget) return;
      if (d.type === "resize" && typeof d.height === "number" && ref.current) {
        const h = Math.max(MIN_HEIGHT, Math.ceil(d.height));
        if (Math.abs(parseInt(ref.current.style.height || "0", 10) - h) > 2) ref.current.style.height = `${h}px`;
      } else if (d.type === "success") {
        ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div className="rx-card rx-widget">
      <iframe
        ref={ref}
        src={embedUrl}
        title="Recepción online del vehículo – IREAUTO 2000"
        allow="clipboard-write; microphone; camera"
        style={{ height: MIN_HEIGHT }}
      />
      <p className="rx-widget-fallback">
        ¿No ves el formulario? <a href={embedUrl} target="_blank" rel="noopener">Ábrelo en una ventana nueva</a> o llámanos al{" "}
        <a href={`tel:${SITE.phoneTaller.tel}`}>{SITE.phoneTaller.label}</a>.
      </p>
    </div>
  );
}
