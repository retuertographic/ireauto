"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { RECEPTION_PATH, RECEPTION_URL, SITE } from "@/lib/ireauto/site";

const WaIcon = ({ size = 26 }: { size?: number }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
    <path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.1l-1 1.2c-.2.2-.4.3-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.7 5.8 5.2 2.9 1.1 3.4.9 4 .8.7-.1 2-.8 2.3-1.6.3-.8.3-1.4.2-1.6l-.6-.3Z" />
  </svg>
);

export function FloatingActions() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const onReception = path.startsWith(RECEPTION_PATH);

  return (
    <>
      {/* Desktop: floating reception pill + WhatsApp */}
      <div className="ire-float">
        {!onReception && (
          <a href={RECEPTION_URL} className="ire-float-reception">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path fill="currentColor" d="M5 11l1.5-4.5h11L19 11m-1.5 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m-11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3M18.9 6c-.2-.6-.8-1-1.4-1h-11c-.7 0-1.2.4-1.4 1L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8l-2.1-6Z" /></svg>
            Recepción online
          </a>
        )}
        <div className="ire-wa">
          {open && (
            <div className="ire-wa-box" role="dialog" aria-label="Contactar por WhatsApp">
              <p className="ire-wa-head">¡Hola! ¿Con quién quieres hablar?</p>
              {SITE.whatsapp.map((w) => (
                <a key={w.phone} href={`https://wa.me/${w.phone}?text=${encodeURIComponent(w.message)}`} target="_blank" rel="noopener" className="ire-wa-contact">
                  <WaIcon size={20} /> {w.name}
                </a>
              ))}
            </div>
          )}
          <button type="button" className="ire-wa-btn" aria-expanded={open} aria-label="WhatsApp" onClick={() => setOpen((o) => !o)}>
            <WaIcon />
          </button>
        </div>
      </div>

      {/* Mobile: persistent bottom action bar — reception always one tap away */}
      <nav className="ire-mbar" aria-label="Acciones rápidas">
        <a href={RECEPTION_URL} className="ire-mbar-main" aria-current={onReception ? "page" : undefined}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" /></svg>
          Check-in online
        </a>
        <a href={`tel:${SITE.phoneTaller.tel}`} aria-label="Llamar al taller">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" /></svg>
          Llamar
        </a>
        <a href={`https://wa.me/${SITE.whatsapp[0].phone}?text=${encodeURIComponent(SITE.whatsapp[0].message)}`} target="_blank" rel="noopener" className="ire-mbar-wa">
          <WaIcon size={20} /> WhatsApp
        </a>
      </nav>
    </>
  );
}
