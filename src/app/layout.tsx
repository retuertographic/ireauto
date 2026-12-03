import type { Metadata, Viewport } from "next";
import { Lato, Merriweather, Montserrat, Open_Sans, Oswald, Roboto, Rubik, Teko, Ubuntu } from "next/font/google";
import "./globals.css";
import "./ireauto.css";
import "./ireauto-chrome.css";
import { Header } from "@/components/sites/ireauto/Header";
import { Footer } from "@/components/sites/ireauto/Footer";
import { FloatingActions } from "@/components/sites/ireauto/FloatingActions";
import { ReceptionModal } from "@/components/sites/ireauto/reception/ReceptionModal";
import { CookieBar } from "@/components/sites/ireauto/CookieBar";
import { SITE, UP } from "@/lib/ireauto/site";

// Only the "latin" subset (Spanish needs no latin-ext) and only the weights the content uses.
// Variable families load as a single file. Nothing is preloaded: on slow phones preloading every
// family competed with the main image; each font now loads only when visible text uses it.
const ubuntu = Ubuntu({ variable: "--font-ubuntu", subsets: ["latin"], weight: ["300", "500", "700"], display: "swap", preload: false });
const lato = Lato({ variable: "--font-lato", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], display: "swap", preload: false });
const teko = Teko({ variable: "--font-teko", subsets: ["latin"], display: "swap", preload: false });
const openSans = Open_Sans({ variable: "--font-open-sans", subsets: ["latin"], display: "swap", preload: false });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], display: "swap", preload: false });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"], display: "swap", preload: false });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], display: "swap", preload: false });
const merriweather = Merriweather({ variable: "--font-merriweather", subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });
const roboto = Roboto({ variable: "--font-roboto", subsets: ["latin"], weight: ["300"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Coches de ocasión y Taller multimarca en Tenerife - Ireauto 2000", template: "%s" },
  description:
    "Taller multimarca en Santa Cruz de Tenerife con laboratorio diésel, coches de ocasión y recepción online del vehículo: registra tu coche antes de llegar y entrégalo sin esperas.",
  icons: {
    icon: [
      { url: UP("cropped-Logo-Ireauto-Citroen-Tenerife-500P24-32x32.png"), sizes: "32x32" },
      { url: UP("cropped-Logo-Ireauto-Citroen-Tenerife-500P24-192x192.png"), sizes: "192x192" },
    ],
    apple: UP("cropped-Logo-Ireauto-Citroen-Tenerife-500P24-180x180.png"),
  },
  openGraph: { locale: "es_ES", siteName: "Ireauto 2000", type: "website" },
};

export const viewport: Viewport = { themeColor: "#333b44", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: SITE.legalName,
  url: SITE.url,
  image: `${SITE.url}/sites/ireauto/uploads/Logo-Ireauto-Citroen-Tenerife-500P24.png`,
  telephone: SITE.phoneTaller.tel,
  email: SITE.emailRecepcion,
  address: { "@type": "PostalAddress", streetAddress: "C. Laura Gröte de la Puerta, 21, Pol. Ind. El Mayorazgo", postalCode: "38110", addressLocality: "Santa Cruz de Tenerife", addressCountry: "ES" },
  geo: { "@type": "GeoCoordinates", latitude: 28.4438453, longitude: -16.2860904 },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "07:30", closes: "16:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "07:30", closes: "16:00" },
  ],
  potentialAction: { "@type": "ReserveAction", target: `${SITE.url}/recepcion-online/`, name: "Recepción online del vehículo" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={[ubuntu, lato, teko, montserrat, rubik, openSans, oswald, merriweather, roboto].map((f) => f.variable).join(" ")}>
      <body>
        <a href="#contenido" className="ire-skip">Saltar al contenido</a>
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
        <FloatingActions />
        <ReceptionModal />
        <CookieBar />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
