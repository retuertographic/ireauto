import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage } from "@/lib/ireauto/content";
import { DiviPage } from "@/components/sites/ireauto/divi/Renderer";
import { ReceptionHomeBlock } from "@/components/sites/ireauto/reception/ReceptionPromo";

export function generateMetadata(): Metadata {
  const p = getPage("home");
  return { title: p?.title, description: p?.description || undefined, alternates: { canonical: "/" } };
}

export default function Home() {
  const page = getPage("home");
  if (!page) notFound();
  // Sections 0 (mobile) and 1 (desktop) are the hero sliders: the online reception goes right after them.
  return (
    <>
      {!JSON.stringify(page.sections).includes("<h1") && <h1 className="sr-only">Taller multimarca, laboratorio diésel y coches de ocasión en Tenerife – IREAUTO 2000</h1>}
      <DiviPage page={page} inject={{ 1: <ReceptionHomeBlock /> }} />
    </>
  );
}
