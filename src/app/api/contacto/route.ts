import { NextResponse } from "next/server";
import { deliver } from "@/lib/ireauto/deliver";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud no válida" }, { status: 400 });
  }
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(body).slice(0, 30)) if (typeof v === "string") clean[k.slice(0, 60)] = v.slice(0, 3000);
  const hasContact = Object.entries(clean).some(([k, v]) => /email|tel[eé]fono/i.test(k) && v.trim().length > 5);
  if (!hasContact || clean.privacidad !== "on") return NextResponse.json({ error: "Faltan datos obligatorios" }, { status: 422 });
  await deliver("contacto", clean);
  return NextResponse.json({ ok: true });
}
