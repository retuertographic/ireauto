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

const UPLOADS = path.join(process.cwd(), "public", "sites", "ireauto", "uploads");
const exists = (f: string) => fs.existsSync(path.join(UPLOADS, f));

/**
 * Use the WebP copies made by scripts/ireauto/optimize_images.py when they exist:
 * "<name>.jpg" → "<name>.webp", and add the 800 px "<name>-m.webp" for phones
 * (`srcM` on images, `cssM` on CSS backgrounds).
 */
function preferWebp(raw: string): string {
  return raw.replace(/\/sites\/ireauto\/uploads\/([^"\\)?#]+?)\.(?:jpe?g|png)(?=["\\)?#])/gi, (m, name: string) =>
    exists(`${name}.webp`) ? `/sites/ireauto/uploads/${name}.webp` : m,
  );
}

const mobileOf = (u: string) => {
  const m = u.match(/\/sites\/ireauto\/uploads\/(.+)\.webp$/);
  return m && exists(`${m[1]}-m.webp`) ? u.replace(/\.webp$/, "-m.webp") : null;
};

function addMobileVariants(node: unknown): void {
  if (Array.isArray(node)) return node.forEach(addMobileVariants);
  if (!node || typeof node !== "object") return;
  const o = node as Record<string, unknown>;
  if (typeof o.src === "string" && o.src.endsWith(".webp")) {
    const m = mobileOf(o.src);
    if (m) o.srcM = m;
  }
  if (typeof o.css === "string" && o.css.includes(".webp")) {
    let changed = false;
    const cssM = o.css.replace(/url\("([^"]+\.webp)"\)/g, (all, u: string) => {
      const m = mobileOf(u);
      if (!m) return all;
      changed = true;
      return `url("${m}")`;
    });
    if (changed) o.cssM = cssM;
  }
  Object.values(o).forEach(addMobileVariants);
}

export function getPage(slug: string): PageContent | null {
  const file = path.join(DIR, `${slug}.json`);
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return null;
  // embedded maps/videos load only when scrolled near (they were fetched on page open)
  let raw = preferWebp(fs.readFileSync(file, "utf8")).replace(/<iframe (?![^>]*loading=)/g, "<iframe loading=\\\"lazy\\\" ");
  if (BASE) {
    // prefix root-relative URLs in JSON values ("/x") and inside HTML/CSS strings (\"/x, &quot;/x)
    raw = raw.replace(/(":\s*")\/(?!\/)/g, `$1${BASE}/`).replace(/(\\")\/(?!\/)/g, `$1${BASE}/`).replace(/(&quot;)\/(?!\/)/g, `$1${BASE}/`);
  }
  const page = JSON.parse(raw) as PageContent;
  addMobileVariants(page);
  return page;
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
