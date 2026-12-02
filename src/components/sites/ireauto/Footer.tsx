/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { RECEPTION_PATH, SITE, UP, bp } from "@/lib/ireauto/site";

type L = { label: string; href: string; badge?: boolean };

const Col = ({ title, links, small }: { title: string; links: L[]; small?: boolean }) => (
  <div className="ire-fcol">
    <h4>{title}</h4>
    <ul className={small ? "ire-fsmall" : undefined}>
      {links.map((l) => (
        <li key={l.label}>
          <a href={bp(l.href)} {...(l.href.startsWith("http") || l.href.endsWith(".pdf") || l.href.endsWith(".png") ? { target: "_blank", rel: "noopener" } : {})}>{l.label}</a>
          {l.badge && <span className="ire-new">NUEVO</span>}
        </li>
      ))}
    </ul>
  </div>
);

const TRANSPARENCIA: L[] = [
  { label: "Reconversión Industrial 2026 (Cabildo de Tenerife)", href: UP("Reconversion-del-sector-industrial.png") },
  { label: "Programa Moves III", href: UP("Plan-Moves-III.pdf") },
  { label: "Subvención renovacion de la imagen de los rótulos en los establecimientos 2024", href: UP("Subvencion-renovacion-de-la-imagen-de-los-rotulos-en-los-establecimientos-2024.pdf") },
  { label: "Subvención Industria 2024", href: UP("cartel_publicidad_SI2024-CUMPL-OK.pdf") },
  { label: "Subvención Industria 2022", href: UP("cartel-subvencion-industria-2022-2024.pdf") },
  { label: "Subvención Industria 2019", href: "/reconocimiento-de-financiacion/" },
  { label: "Plan de Recuperación y Transformación en Calle Laura Grote, 17", href: UP("web-LAURA-GROTE-17_compressed.pdf") },
  { label: "Plan de Recuperación y Transformación en Calle Laura Grote, 21", href: UP("web-LAURA-GROTE-21_compressed.pdf") },
  { label: "Plan de Recuperación y Transformación en Calle 305, 1. Pol. Costa Sur", href: UP("Proyecto-Instalacion-Fotovoltaica-Autoconsumo-38_88-kWp-y-mejora-en-eficiencia-energetica.pdf") },
];

export function Footer() {
  return (
    <footer className="ire-footer">
      <div className="ire-footer-grid">
        <div className="ire-fcol ire-fbrand">
          <img src={UP("Logo-Ireauto-Citroen-Tenerife-500P24.webp")} alt="IREAUTO 2000" width={116} height={116} loading="lazy" />
          <h4>{SITE.legalName}</h4>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener" className="ire-address">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path fill="#d0222c" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>
            <span>{SITE.address.map((a) => <span key={a}>{a}<br /></span>)}</span>
          </a>
          <p className="ire-fcontact">
            Taller <a href={`tel:${SITE.phoneTaller.tel}`}>{SITE.phoneTaller.label}</a> · Ventas <a href={`tel:${SITE.phoneVentas.tel}`}>{SITE.phoneVentas.label}</a>
            <br />
            <a href={`mailto:${SITE.emailRecepcion}`}>{SITE.emailRecepcion}</a>
          </p>
        </div>
        <Col title="IREAUTO 2000" links={[{ label: "Ocasión Ireauto", href: SITE.ocasionUrl, badge: true }, { label: "Promociones", href: "/#promociones-taller" }, { label: "LABORATORIO DIÉSEL", href: "/reparacion-inyectores-diesel-tenerife/", badge: true }]} />
        <Col title="Servicios" links={[{ label: "Recepción online del vehículo", href: RECEPTION_PATH, badge: true }, { label: "Taller", href: "/taller-multimarca-tenerife/" }, { label: "Oferta Seguros", href: "/seguros/" }, { label: "Alquiler de Coches", href: "https://www.aivalu.es/" }]} />
        <Col title="Blog" links={[{ label: "Cambiar Vehículo a Turismo", href: "/pasar-vehiculo-mixto-a-turismo-tenerife/" }, { label: "Consejos AdBlue", href: "/consejos-adblue-taller-diesel-tenerife/" }, { label: "Descarbonizar el motor", href: "/descarbonizar-motor-tenerife/" }, { label: "Todas las entradas", href: "/blog/" }]} />
      </div>
      <hr className="ire-fsep" />
      <div className="ire-footer-grid">
        <div className="ire-fcol ire-fbrand">
          <img src={UP("piston1.webp")} alt="Taller multimarca en Tenerife" width={100} height={100} className="ire-fpiston" loading="lazy" />
          <p className="ire-fmuted">Taller Multimarca Tenerife</p>
        </div>
        <div className="ire-fcol">
          <Col title="Aviso legal" links={[{ label: "Política de Privacidad", href: "/politica-de-privacidad/" }, { label: "Política de Cookies", href: "/politica-de-cookies/" }]} />
          <h4 className="ire-fsocial-title">Síguenos</h4>
          <div className="ire-social">
            <a href={SITE.facebook} target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6Z" /></svg></a>
            <a href={SITE.youtube} target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.1V8.9l5.7 3.1-5.7 3.1Z" /></svg></a>
          </div>
        </div>
        <Col title="Servicios taller" links={[{ label: "BATERÍAS -30%", href: "/cambio-baterias-tenerife/", badge: true }, { label: "PROMO KIT Distribución", href: "/taller-cambio-kit-distribucion-tenerife/" }, { label: "ETIQUETAS DGT", href: "/taller-multimarca-tenerife/#etiquetas-ambientales", badge: true }, { label: "Reparación Inyectores", href: "/reparacion-inyectores-diesel-tenerife/" }, { label: "Revisión de Tacógrafos", href: "/revision-tacografos-tenerife/" }, { label: "Limpieza con ozono", href: "/limpieza-coche-ozono-taller-tenerife/" }]} />
        <div className="ire-fcol">
          <Col title="Medio ambiente" small links={[{ label: "Política de Calidad y Medio Ambiente", href: "/politica-de-calidad-y-medio-ambiente/" }, { label: "Desempeño Ambiental", href: "/desempeno-ambiental/" }]} />
          <div className="ire-fcol ire-ftransp">
            <h4>Transparencia</h4>
            <ul className="ire-fsmall ire-flinks">
              {TRANSPARENCIA.map((l) => <li key={l.label}><a href={bp(l.href)} target={l.href.includes("/sites/") ? "_blank" : undefined} rel="noopener">{l.label}</a></li>)}
            </ul>
            <Link href="/portal-de-transparencia/" className="ire-transp-btn">Portal de Transparencia</Link>
          </div>
        </div>
      </div>
      <p className="ire-copy">
        Copyright © {new Date().getFullYear()} Ireauto 2000 SL · Web gestionada por <a href="https://www.somosmarketers.com" target="_blank" rel="noopener">SomosMarketers.</a>
      </p>
    </footer>
  );
}
