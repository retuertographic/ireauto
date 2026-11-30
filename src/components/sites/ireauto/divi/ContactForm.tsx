"use client";

import Link from "next/link";
import { useState, type CSSProperties, type FormEvent } from "react";
import type { FormField } from "@/lib/ireauto/types";
import { IS_STATIC, RECEPTION_URL, SITE } from "@/lib/ireauto/site";

type Status = "idle" | "sending" | "ok" | "error";

export function ContactForm({ title, fields, submit, className, style }: { title?: string; fields: FormField[]; submit: string; className?: string; style?: CSSProperties }) {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    if (IS_STATIC) {
      // Demo build without server: hand the message to the user's email app.
      const body = Object.entries(data).filter(([k]) => k !== "privacidad").map(([k, v]) => `${k}: ${String(v)}`).join("\n");
      location.href = `mailto:${SITE.emailRecepcion}?subject=${encodeURIComponent(title || "Contacto web")}&body=${encodeURIComponent(body)}`;
      setStatus("ok");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contacto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, page: location.pathname, form: title }) });
      setStatus(res.ok ? "ok" : "error");
      if (res.ok) e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className={`${className ?? ""} dv-form`} style={style}>
      {title && <h2 className="dv-form-title">{title}</h2>}
      <p className="dv-form-tip">
        ¿Vienes al taller? <a href={RECEPTION_URL}>Haz la recepción online de tu vehículo</a> y ahórrate la espera en el mostrador.
      </p>
      <form onSubmit={onSubmit} className="dv-form-grid">
        {fields.filter((f) => f.type !== "hidden").map((f, i) => {
          const label = f.label || f.placeholder || f.name;
          const id = `${f.name || "f"}-${i}`;
          const req = /^(nombre|tel|email|matr|mensaje)/i.test(label);
          const full = !f.half || f.tag === "textarea";
          const type = /email/i.test(label) ? "email" : /tel[eé]fono|phone/i.test(label) ? "tel" : "text";
          return (
            <label key={id} htmlFor={id} className={full ? "dv-field dv-field-full" : "dv-field"}>
              <span className="sr-only">{label}</span>
              {f.tag === "textarea" ? (
                <textarea id={id} name={label} placeholder={label} rows={5} required={req} />
              ) : f.tag === "select" ? (
                <select id={id} name={label} required defaultValue="">
                  {(f.options || []).map((o) => <option key={o} value={o === f.options?.[0] ? "" : o}>{o}</option>)}
                </select>
              ) : f.type === "checkbox" ? (
                <span className="dv-check"><input id={id} type="checkbox" name={label} required /> {label}</span>
              ) : (
                <input id={id} name={label} type={type} placeholder={label} required={req} autoComplete={type === "email" ? "email" : type === "tel" ? "tel" : /^nombre/i.test(label) ? "given-name" : /apellido/i.test(label) ? "family-name" : "off"} />
              )}
            </label>
          );
        })}
        {fields.filter((f) => f.type === "hidden" && (f.options?.[0]?.length ?? 0) > 80).map((f) => (
          <p key={f.name} className="dv-field-full dv-legal-note">{f.options?.[0]}</p>
        ))}
        <label className="dv-field dv-field-full dv-check">
          <input type="checkbox" name="privacidad" required /> He leído y acepto la <Link href="/politica-de-privacidad/">política de privacidad</Link>
        </label>
        <div className="dv-field-full dv-form-actions">
          <button type="submit" className="dv-btn dv-btn-solid" disabled={status === "sending"}>
            {status === "sending" ? "Enviando…" : submit || "Enviar"}
          </button>
          <span role="status" className="dv-form-status">
            {status === "ok" && "¡Gracias! Hemos recibido tu mensaje y te contactaremos en breve."}
            {status === "error" && "No se pudo enviar. Llámanos al 922 235 064 o escríbenos por WhatsApp."}
          </span>
        </div>
      </form>
    </div>
  );
}
