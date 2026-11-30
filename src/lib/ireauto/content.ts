import fs from "node:fs";
import path from "node:path";
import type { PageContent } from "./types";
import { BASE } from "./site";

const DIR = path.join(process.cwd(), "src", "content", "ireauto");

/** Every route copied from ireauto.es (slug "home" is "/"). */
export function listSlugs(): string[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => f.replace(/\.json$/, ""));
}

export function getPage(slug: string): PageContent | null {
  const file = path.join(DIR, `${slug}.json`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  let raw = fs.readFileSync(file, "utf8");
  if (BASE) {
    // prefix root-relative URLs in JSON values ("/x") and inside HTML/CSS strings (\"/x, &quot;/x)
    raw = raw.replace(/(":\s*")\/(?!\/)/g, `$1${BASE}/`).replace(/(\\")\/(?!\/)/g, `$1${BASE}/`).replace(/(&quot;)\/(?!\/)/g, `$1${BASE}/`);
  }
  return JSON.parse(raw) as PageContent;
}

/** Category archive titles (the live archive template renders no heading). */
export const ARCHIVE_TITLES: Record<string, string> = {
  "citroen-tenerife": "Citroën Tenerife",
  "consejos-taller": "Consejos Taller",
  "gama-suv": "Gama SUV",
};

/** Pages where the online-reception call to action is shown before the footer. */
export const SERVICE_SLUGS = new Set([
  "taller-multimarca-tenerife",
  "reparacion-inyectores-diesel-tenerife",
  "revision-tacografos-tenerife",
  "cambio-baterias-tenerife",
  "taller-cambio-kit-distribucion-tenerife",
  "limpieza-coche-ozono-taller-tenerife",
  "taller-tenerife-iniciativa-solidaria",
  "seguros",
  "descarbonizar-motor-tenerife",
  "consejos-adblue-taller-diesel-tenerife",
  "pasar-vehiculo-mixto-a-turismo-tenerife",
  "blog",
]);
