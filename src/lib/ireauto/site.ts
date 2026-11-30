/** Business data shared by header, footer, reception and contact. */
export const SITE = {
  name: "IREAUTO 2000",
  legalName: "IREAUTO 2000 SL",
  url: "https://ireauto.es",
  address: ["C. Laura Gröte de la Puerta, 21", "Pol. Ind. El Mayorazgo", "38110 Santa Cruz de Tenerife"],
  mapsUrl:
    "https://www.google.com/maps/dir//Ireauto+2000+C.+Laura+Grote+de+la+Prta,+21+38110+Santa+Cruz+de+Tenerife/@28.4438453,-16.2860904,18z",
  phoneTaller: { label: "922 235 064", tel: "+34922235064" },
  phoneVentas: { label: "922 826 427", tel: "+34922826427" },
  emailRecepcion: "recepcion@ireauto.com",
  whatsapp: [
    { name: "TALLER IREAUTO 2000", phone: "34616623477", message: "¡Hola! Quiero pedir cita en el taller" },
    { name: "LABORATORIO DIÉSEL", phone: "34687739900", message: "¡Hola! Quiero pedir cita en el Lab Diésel" },
    { name: "VENTA VEHÍCULOS", phone: "34672292580", message: "¡Hola! Me interesa un vehículo" },
  ],
  hours: "Lunes a jueves 07:30 – 16:30 h · Viernes 07:30 – 16:00 h",
  ocasionUrl: "https://ocasion.ireauto.es/",
  facebook: "https://www.facebook.com/ireauto/",
  youtube: "https://youtu.be/J48W7TLMzHU",
};

/** Base path when the site is served from a sub-folder (GitHub Pages: "/ireauto"). Empty in production on ireauto.es. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-relative URL with the base path (for plain <a>/<img>; next/link already does it). */
export const bp = (href: string) => (BASE && href.startsWith("/") && !href.startsWith("//") && !href.startsWith(BASE + "/") ? BASE + href : href);

/** True on the static GitHub Pages build, where there is no server for /api routes. */
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export const RECEPTION_PATH = "/recepcion-online/";
export const RECEPTION_URL = bp(RECEPTION_PATH);

export const NAV = [
  { label: "INICIO", href: "/" },
  { label: "IREAUTO OCASION", href: SITE.ocasionUrl },
  { label: "TALLER", href: "/taller-multimarca-tenerife/" },
  { label: "LAB DIÉSEL", href: "/reparacion-inyectores-diesel-tenerife/" },
  { label: "CONTACTO", href: "/#contacto" },
  { label: "BLOG", href: "/blog/" },
];

export const UP = (f: string) => `${BASE}/sites/ireauto/uploads/${f}`;
