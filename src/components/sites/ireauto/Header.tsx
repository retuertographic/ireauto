"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV, RECEPTION_PATH, RECEPTION_URL, SITE, UP, bp } from "@/lib/ireauto/site";

function ReceptionTopBar() {
  return (
    <div className="ire-topbar" role="region" aria-label="Recepción online">
      <div className="ire-topbar-inner">
        <span className="ire-badge">NUEVO</span>
        <p>
          <strong>Recepción online<span className="ire-hide-sm"> del vehículo</span>:</strong>
          <span className="ire-hide-sm"> registra tu coche antes de llegar y entrégalo sin esperas en el mostrador.</span>
        </p>
        <a href={RECEPTION_URL} className="ire-topbar-cta">Hacer check-in <span aria-hidden>→</span></a>
      </div>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 140);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : href.startsWith("/") && !href.includes("#") && path.startsWith(href));

  return (
    <header className="ire-header" data-scrolled={scrolled}>
      <ReceptionTopBar />
      {/* Desktop band: centred logo + piston badge, as on the live site */}
      <div className="ire-brandbar">
        <div className="ire-brandbar-side" />
        <Link href="/" className="ire-logo" aria-label="IREAUTO 2000 — inicio">
          <img src={UP("Logo-Ireauto-Citroen-Tenerife-500P24.webp")} alt="IREAUTO 2000" width={96} height={96} loading="lazy" />
        </Link>
        <Link href="/taller-multimarca-tenerife/" className="ire-piston" aria-label="Taller multimarca en Tenerife">
          <img src={UP("piston1.webp")} alt="Taller multimarca en Tenerife" width={81} height={81} loading="lazy" />
        </Link>
      </div>
      <div className="ire-navbar">
        <Link href="/" className="ire-wordmark">
          <img src={UP("Logo-Ireauto-Citroen-Tenerife-600X80P.webp")} alt="IREAUTO 2000" width={157} height={21} loading="lazy" />
        </Link>
        <Link href="/" className="ire-mobile-logo" aria-label="IREAUTO 2000 — inicio">
          <img src={UP("Logo-Ireauto-Citroen-Tenerife-500P24.webp")} alt="" width={44} height={44} />
          <span>IREAUTO 2000</span>
        </Link>
        <nav className="ire-nav" data-open={open} aria-label="Principal" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          <ul>
            {NAV.map((n) => (
              <li key={n.label}>
                <a href={bp(n.href)} aria-current={active(n.href) ? "page" : undefined} {...(n.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                  {n.label}
                </a>
              </li>
            ))}
            <li className="ire-nav-reception">
              <a href={RECEPTION_URL} aria-current={path.startsWith(RECEPTION_PATH) ? "page" : undefined}>RECEPCIÓN ONLINE</a>
            </li>
            <li className="ire-nav-phone">
              <a href={`tel:${SITE.phoneTaller.tel}`}>Taller {SITE.phoneTaller.label}</a>
            </li>
          </ul>
        </nav>
        <span className="ire-tagline">Taller Multimarca Tenerife</span>
        <a href={RECEPTION_URL} className="ire-mobile-cta">Check-in</a>
        <button type="button" className="ire-burger" aria-expanded={open} aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen((o) => !o)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
