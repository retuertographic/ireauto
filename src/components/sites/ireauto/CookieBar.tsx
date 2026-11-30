"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "ire-cookies";

export function CookieBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      // reading browser storage can only happen after hydration
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShow(!localStorage.getItem(KEY));
    } catch {
      setShow(true);
    }
  }, []);
  const decide = (v: string) => {
    try { localStorage.setItem(KEY, v); } catch { /* storage unavailable */ }
    setShow(false);
  };
  if (!show) return null;
  return (
    <aside className="ire-cookies" aria-label="Aviso de cookies">
      <p>
        Utilizamos cookies para ofrecerte la mejor experiencia en nuestra web. Puedes aprender más sobre qué cookies utilizamos o desactivarlas en los{" "}
        <Link href="/politica-de-cookies/">ajustes</Link>.
      </p>
      <div>
        <button type="button" className="ire-cookie-accept" onClick={() => decide("all")}>Aceptar</button>
        <button type="button" className="ire-cookie-reject" onClick={() => decide("necessary")}>Solo necesarias</button>
      </div>
    </aside>
  );
}
