"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BASE, RECEPTION_PATH, SITE, UP } from "@/lib/ireauto/site";
import { TALLER_FLOW } from "./TallerFlowWidget";

const HASH = "#recepcion";

/** True for a plain link to the reception page (no "#como-funciona"-style anchor). */
function isReceptionLink(a: HTMLAnchorElement): boolean {
  if (a.target && a.target !== "_self") return false;
  let url: URL;
  try {
    url = new URL(a.href, window.location.href);
  } catch {
    return false;
  }
  if (url.origin !== window.location.origin) return false;
  const path = BASE && url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) : url.pathname;
  const normalized = path.endsWith("/") ? path : `${path}/`;
  return normalized === RECEPTION_PATH && (!url.hash || url.hash === "#formulario");
}

/**
 * Full-screen online reception (Taller Flow widget), opened from every "Recepción online"
 * button instead of navigating to /recepcion-online/. The page itself keeps its inline widget.
 * Links still work without JavaScript, and Ctrl/⌘/middle-click opens the page as usual.
 */
export function ReceptionModal() {
  const path = usePathname();
  const onReceptionPage = path.startsWith(RECEPTION_PATH);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // iframe stays loaded after the first open, so progress isn't lost
  const frameRef = useRef<HTMLIFrameElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const embedUrl = `${TALLER_FLOW.base}/embed/${TALLER_FLOW.widgetKey}`;

  const show = useCallback((pushHistory: boolean) => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setMounted(true);
    setOpen(true);
    if (pushHistory && window.location.hash !== HASH) {
      window.history.pushState({ rxModal: true }, "", `${window.location.pathname}${window.location.search}${HASH}`);
    }
  }, []);

  const hide = useCallback(() => {
    // Opened through history: go back so the browser's back button and the close button agree.
    if ((window.history.state as { rxModal?: boolean } | null)?.rxModal) window.history.back();
    else {
      if (window.location.hash === HASH) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      setOpen(false);
    }
  }, []);

  // Intercept clicks on any reception link (header, menu, floating button, home block, footer, 404…).
  useEffect(() => {
    if (onReceptionPage) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !isReceptionLink(a)) return;
      e.preventDefault();
      show(true);
    };
    // Start loading the widget (hidden) as soon as the visitor points at, focuses or touches a reception link.
    const warm = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && isReceptionLink(a)) setMounted(true);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("focusin", warm);
    document.addEventListener("touchstart", warm, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("focusin", warm);
      document.removeEventListener("touchstart", warm);
    };
  }, [onReceptionPage, show]);

  // Back button closes the modal; a shared link ending in #recepcion opens it.
  useEffect(() => {
    if (onReceptionPage) return;
    const onPop = () => setOpen(window.location.hash === HASH);
    window.addEventListener("popstate", onPop);
    const t = window.location.hash === HASH ? window.setTimeout(() => show(false), 0) : undefined;
    return () => {
      window.removeEventListener("popstate", onPop);
      window.clearTimeout(t);
    };
  }, [onReceptionPage, show]);

  // Lock page scroll, close with Escape, move focus in and back out.
  useEffect(() => {
    if (!open) {
      lastFocus.current?.focus?.();
      return;
    }
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, hide]);

  // The widget reports its content height; the modal body scrolls around it.
  useEffect(() => {
    if (!mounted) return;
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== TALLER_FLOW.base || ev.source !== frameRef.current?.contentWindow) return;
      const d = ev.data as { __taller_widget?: boolean; type?: string; height?: number } | null;
      if (!d?.__taller_widget || !frameRef.current) return;
      if (d.type === "resize" && typeof d.height === "number") frameRef.current.style.height = `${Math.ceil(d.height)}px`;
      else if (d.type === "success") frameRef.current.parentElement?.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [mounted]);

  if (onReceptionPage || !mounted) return null;

  return (
    <div className="rxm" role="dialog" aria-modal="true" aria-labelledby="rxm-title" hidden={!open}>
      <header className="rxm-bar">
        <img src={UP("Logo-Ireauto-Citroen-Tenerife-500P24.webp")} alt="" width={36} height={36} className="rxm-logo" />
        <div className="rxm-titles">
          <p id="rxm-title" className="rxm-title">Recepción online del vehículo</p>
          <p className="rxm-sub">Taller IREAUTO 2000 · deja tu coche sin esperas</p>
        </div>
        <a className="rxm-phone" href={`tel:${SITE.phoneTaller.tel}`}>{SITE.phoneTaller.label}</a>
        <button ref={closeRef} type="button" className="rxm-close" onClick={hide} aria-label="Cerrar la recepción online">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path fill="currentColor" d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7l-1.4-1.4L9.2 12 2.9 5.7l1.4-1.4 6.3 6.3 6.3-6.3 1.4 1.4Z" /></svg>
        </button>
      </header>
      <div className="rxm-body">
        <iframe
          ref={frameRef}
          src={embedUrl}
          title="Recepción online del vehículo – IREAUTO 2000"
          allow="clipboard-write; microphone; camera"
        />
      </div>
    </div>
  );
}
