import { NextResponse } from "next/server";
import { EMPTY, normalizePlate, summaryLines, validateAll, type ReceptionData } from "@/lib/ireauto/reception";
import { deliver } from "@/lib/ireauto/deliver";

const MAX_BYTES = 6_000_000;

function makeRef() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `IRE-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function POST(req: Request) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BYTES) return NextResponse.json({ error: "Las fotos ocupan demasiado. Adjunta menos imágenes." }, { status: 413 });

  let body: Partial<ReceptionData>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud no válida" }, { status: 400 });
  }

  // keep only known fields, with the right types
  const d = { ...EMPTY } as ReceptionData;
  for (const k of Object.keys(EMPTY) as (keyof ReceptionData)[]) {
    const v = body[k];
    const base = EMPTY[k];
    if (Array.isArray(base) && Array.isArray(v)) (d[k] as string[]) = v.filter((x) => typeof x === "string").slice(0, 20).map((x) => (k === "photos" ? x : x.slice(0, 200)));
    else if (typeof base === "boolean") (d[k] as boolean) = v === true;
    else if (typeof base === "string" && typeof v === "string") (d[k] as string) = k === "signature" ? v : v.slice(0, 2000);
  }
  d.photos = d.photos.filter((p) => p.startsWith("data:image/")).slice(0, 5);
  if (d.signature && !d.signature.startsWith("data:image/png")) d.signature = "";
  d.plate = normalizePlate(d.plate);

  const errors = Object.entries(validateAll(d)).filter(([, v]) => v);
  if (errors.length) return NextResponse.json({ error: errors[0][1], fields: Object.fromEntries(errors) }, { status: 422 });

  const ref = makeRef();
  await deliver("recepcion", { ref, summary: summaryLines(d, ref).join("\n"), ...d });
  return NextResponse.json({ ref });
}
