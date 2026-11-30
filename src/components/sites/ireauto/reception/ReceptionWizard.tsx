"use client";

/* eslint-disable @next/next/no-img-element -- previews of user photos (data URLs) */
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  BUDGET, CONTACT_PREF, DROP_OFF, EMPTY, FUELS, SERVICES, SLOTS, VEHICLE_TYPES, WARNING_LIGHTS,
  labelOf, normalizePlate, summaryLines, validateStep, type Errors, type ReceptionData,
} from "@/lib/ireauto/reception";
import { IS_STATIC, SITE, bp } from "@/lib/ireauto/site";
import { SignaturePad } from "./SignaturePad";

const STEP_TITLES = ["Vehículo", "Servicio", "Cita y entrega", "Tus datos", "Confirmar"];
const DRAFT_KEY = "ire-recepcion-draft";
const MAX_PHOTOS = 5;

function Field({ label, error, children, hint, full }: { label: string; error?: string; children: ReactNode; hint?: string; full?: boolean }) {
  return (
    <label className={`rx-field${full ? " rx-full" : ""}${error ? " rx-invalid" : ""}`}>
      <span className="rx-label">{label}</span>
      {children}
      {hint && !error && <span className="rx-hint">{hint}</span>}
      {error && <span className="rx-error" role="alert">{error}</span>}
    </label>
  );
}

function Chips({ options, value, onChange, multi = true }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; multi?: boolean }) {
  return (
    <div className="rx-chips">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            type="button"
            key={o}
            className="rx-chip"
            aria-pressed={on}
            onClick={() => {
              if (!multi) return onChange([o]);
              if (o === "Ninguno") return onChange(on ? [] : ["Ninguno"]);
              const base = value.filter((x) => x !== "Ninguno");
              onChange(on ? base.filter((x) => x !== o) : [...base, o]);
            }}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** Downscale photos in the browser so the request stays small (max 1280px, JPEG q=0.72). */
async function compress(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

function icsFile(d: ReceptionData, ref: string) {
  const day = d.date.replace(/-/g, "");
  const start = /^Primera/.test(d.slot) ? "073000" : /^Media/.test(d.slot) ? "090000" : /^Mediod/.test(d.slot) ? "120000" : "140000";
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IREAUTO 2000//Recepcion online//ES", "BEGIN:VEVENT",
    `UID:${ref}@ireauto.es`, `DTSTART:${day}T${start}`, `SUMMARY:Taller IREAUTO 2000 – ${normalizePlate(d.plate)} (pendiente de confirmar)`,
    `LOCATION:${SITE.address.join(", ")}`, `DESCRIPTION:Recepción online ${ref}. ${d.services.join(", ")}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

export function ReceptionWizard({ initialService }: { initialService?: string }) {
  const [d, setD] = useState<ReceptionData>(EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ ref: string } | null>(null);
  const [fail, setFail] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  // restore draft (per-browser convenience only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<ReceptionData>;
        // restoring a draft from browser storage can only happen after hydration
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setD((x) => ({ ...x, ...saved, photos: [], signature: "", privacy: false, authorize: false }));
      }
    } catch { /* ignore */ }
    if (initialService && (SERVICES as readonly string[]).includes(initialService)) setD((x) => ({ ...x, services: x.services.includes(initialService) ? x.services : [...x.services, initialService] }));
    loaded.current = true;
  }, [initialService]);

  useEffect(() => {
    if (!loaded.current || done) return;
    try {
      const { photos, signature, ...rest } = d;
      void photos; void signature;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
    } catch { /* ignore */ }
  }, [d, done]);

  const set = <K extends keyof ReceptionData>(k: K, v: ReceptionData[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const inp = (k: keyof ReceptionData) => ({
    value: d[k] as string,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value as never),
  });

  const scrollTop = () => top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const next = () => {
    const e = validateStep(step, d);
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".rx-invalid input, .rx-invalid textarea, .rx-invalid select, .rx-invalid button")?.focus());
      return;
    }
    setStep((s) => Math.min(s + 1, 4));
    scrollTop();
  };
  const back = () => { setStep((s) => Math.max(s - 1, 0)); scrollTop(); };

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, MAX_PHOTOS - d.photos.length);
    const out = await Promise.all(list.map(compress));
    set("photos", [...d.photos, ...out].slice(0, MAX_PHOTOS));
  }

  async function submit() {
    const e = validateStep(4, d);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    setSending(true);
    setFail("");
    if (IS_STATIC) {
      // Demo build without server: the summary is sent by the customer via WhatsApp / email from the confirmation screen.
      const now = new Date();
      const ref = `IRE-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      setDone({ ref });
      setSending(false);
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      scrollTop();
      return;
    }
    try {
      const res = await fetch("/api/recepcion", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, plate: normalizePlate(d.plate) }) });
      const json = (await res.json().catch(() => ({}))) as { ref?: string; error?: string };
      if (!res.ok || !json.ref) throw new Error(json.error || "Error");
      setDone({ ref: json.ref });
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      scrollTop();
    } catch (err) {
      setFail(err instanceof Error && err.message !== "Error" ? err.message : "No hemos podido registrar la recepción. Inténtalo de nuevo o envíanosla por WhatsApp.");
    } finally {
      setSending(false);
    }
  }

  const waText = (ref?: string) => `https://wa.me/${SITE.whatsapp[0].phone}?text=${encodeURIComponent(summaryLines(d, ref).join("\n"))}`;

  if (done) {
    return (
      <div className="rx-card rx-done" ref={top}>
        <div className="rx-done-icon" aria-hidden>✓</div>
        <h2>¡Recepción registrada!</h2>
        <p className="rx-ref">Referencia <strong>{done.ref}</strong></p>
        {IS_STATIC && (
          <p className="rx-fail">
            Versión de demostración: pulsa <strong>«Enviar resumen por WhatsApp»</strong> o{" "}
            <a href={`mailto:${SITE.emailRecepcion}?subject=${encodeURIComponent(`Recepción online ${done.ref}`)}&body=${encodeURIComponent(summaryLines(d, done.ref).join("\n"))}`}>envíalo por email</a> para que llegue al taller.
          </p>
        )}
        <p>
          Hemos recibido los datos de tu <strong>{d.brand} {d.model}</strong> ({normalizePlate(d.plate)}). Recepción te confirmará la cita por{" "}
          <strong>{d.contactPref === "WhatsApp" ? "WhatsApp" : d.contactPref.toLowerCase()}</strong> para el <strong>{new Date(d.date + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}</strong>, franja: {d.slot.toLowerCase()}.
        </p>
        <ul className="rx-next">
          <li>Cuando llegues, indica tu matrícula o la referencia en recepción: tu orden de trabajo ya estará preparada.</li>
          <li>Retira los objetos de valor del vehículo y trae la documentación si vas a pasar ITV o pre-ITV.</li>
          <li>Te enviaremos el presupuesto antes de reparar{d.budget !== "avisar" ? ` (salvo importes inferiores a ${d.budget} €, que has autorizado)` : ""}.</li>
        </ul>
        <div className="rx-actions rx-actions-center">
          <a className="dv-btn dv-btn-solid" href={waText(done.ref)} target="_blank" rel="noopener">Enviar resumen por WhatsApp</a>
          <a className="dv-btn ire-btn-outline" href={icsFile(d, done.ref)} download={`cita-ireauto-${done.ref}.ics`}>Añadir al calendario</a>
          <button type="button" className="dv-btn ire-btn-outline" onClick={() => window.print()}>Imprimir resumen</button>
        </div>
      </div>
    );
  }

  const progress = ((step + 1) / STEP_TITLES.length) * 100;

  return (
    <div className="rx-card" ref={top}>
      <ol className="rx-steps" aria-label="Pasos">
        {STEP_TITLES.map((t, i) => (
          <li key={t} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
            <button type="button" disabled={i > step} onClick={() => i < step && setStep(i)}>
              <span className="rx-step-n">{i < step ? "✓" : i + 1}</span>
              <span className="rx-step-t">{t}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="rx-progress" aria-hidden><span style={{ width: `${progress}%` }} /></div>

      <form onSubmit={(e) => { e.preventDefault(); if (step < 4) next(); else submit(); }} noValidate>
        {step === 0 && (
          <fieldset className="rx-grid">
            <legend className="rx-legend">¿Qué vehículo traes?</legend>
            <Field label="Matrícula *" error={errors.plate} hint="Ej.: 1234 LMN o TF-1234-BC">
              <input {...inp("plate")} onChange={(e) => set("plate", e.target.value.toUpperCase())} className="rx-plate" placeholder="0000 BBB" autoComplete="off" inputMode="text" maxLength={12} />
            </Field>
            <Field label="Tipo de vehículo">
              <select {...inp("vehicleType")}>{VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}</select>
            </Field>
            <Field label="Marca *" error={errors.brand}><input {...inp("brand")} placeholder="Citroën, Renault, Ford…" autoComplete="off" /></Field>
            <Field label="Modelo *" error={errors.model}><input {...inp("model")} placeholder="Berlingo, Trafic, C4…" autoComplete="off" /></Field>
            <Field label="Kilómetros *" error={errors.km}><input {...inp("km")} inputMode="numeric" placeholder="85000" /></Field>
            <Field label="Año"><input {...inp("year")} inputMode="numeric" placeholder="2019" maxLength={4} /></Field>
            <Field label="Combustible" full>
              <Chips options={FUELS} value={d.fuel ? [d.fuel] : []} onChange={(v) => set("fuel", v[0] ?? "")} multi={false} />
            </Field>
            <Field label="Nº de bastidor (opcional)" hint="Agiliza el pedido de recambios" full><input {...inp("vin")} onChange={(e) => set("vin", e.target.value.toUpperCase())} maxLength={17} autoComplete="off" /></Field>
          </fieldset>
        )}

        {step === 1 && (
          <fieldset className="rx-grid">
            <legend className="rx-legend">¿Qué necesita tu vehículo?</legend>
            <Field label="Servicios *" error={errors.services} full>
              <Chips options={SERVICES} value={d.services} onChange={(v) => set("services", v)} />
            </Field>
            <Field label="Describe el problema o síntomas" error={errors.description} hint="¿Cuándo ocurre? ¿Ruidos, vibraciones, olores? ¿Desde cuándo?" full>
              <textarea {...inp("description")} rows={4} placeholder="Ej.: al frenar se oye un chirrido en la rueda delantera izquierda desde hace una semana" />
            </Field>
            <Field label="¿Hay algún testigo encendido en el cuadro?" full>
              <Chips options={WARNING_LIGHTS} value={d.lights} onChange={(v) => set("lights", v)} />
            </Field>
            <div className="rx-field rx-full">
              <span className="rx-label">Fotos (opcional, máx. {MAX_PHOTOS})</span>
              <span className="rx-hint">Una foto del cuadro de mandos, del testigo o del daño nos ayuda a preparar el diagnóstico.</span>
              <div className="rx-photos">
                {d.photos.map((p, i) => (
                  <div key={i} className="rx-photo">
                    <img src={p} alt={`Foto ${i + 1}`} />
                    <button type="button" aria-label={`Quitar foto ${i + 1}`} onClick={() => set("photos", d.photos.filter((_, k) => k !== i))}>×</button>
                  </div>
                ))}
                {d.photos.length < MAX_PHOTOS && (
                  <label className="rx-photo-add">
                    <input type="file" accept="image/*" multiple capture="environment" onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} />
                    <span aria-hidden>＋</span> Añadir foto
                  </label>
                )}
              </div>
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset className="rx-grid">
            <legend className="rx-legend">¿Cuándo te viene bien?</legend>
            <Field label="Día preferido *" error={errors.date} hint="De lunes a viernes. Te confirmaremos la disponibilidad.">
              <input type="date" {...inp("date")} min={tomorrow()} />
            </Field>
            <Field label="Franja horaria *" error={errors.slot}>
              <select {...inp("slot")}><option value="">Elige una franja</option>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <div className="rx-field rx-full">
              <span className="rx-label">Entrega del vehículo</span>
              <div className="rx-options">
                {DROP_OFF.map((o) => (
                  <label key={o.v} className="rx-option" data-checked={d.dropOff === o.v}>
                    <input type="radio" name="dropOff" value={o.v} checked={d.dropOff === o.v} onChange={() => set("dropOff", o.v)} />
                    <span><strong>{o.label}</strong><small>{o.hint}</small></span>
                  </label>
                ))}
              </div>
            </div>
            <div className="rx-field rx-full">
              <span className="rx-label">Presupuesto</span>
              <div className="rx-options rx-options-inline">
                {BUDGET.map((o) => (
                  <label key={o.v} className="rx-option" data-checked={d.budget === o.v}>
                    <input type="radio" name="budget" value={o.v} checked={d.budget === o.v} onChange={() => set("budget", o.v)} />
                    <span><strong>{o.label}</strong></span>
                  </label>
                ))}
              </div>
            </div>
          </fieldset>
        )}

        {step === 3 && (
          <fieldset className="rx-grid">
            <legend className="rx-legend">¿Cómo te contactamos?</legend>
            <Field label="Nombre *" error={errors.name}><input {...inp("name")} autoComplete="given-name" /></Field>
            <Field label="Apellidos"><input {...inp("surname")} autoComplete="family-name" /></Field>
            <Field label="Teléfono / WhatsApp *" error={errors.phone}><input {...inp("phone")} type="tel" autoComplete="tel" placeholder="6XX XXX XXX" /></Field>
            <Field label="Email *" error={errors.email}><input {...inp("email")} type="email" autoComplete="email" /></Field>
            <Field label="NIF / CIF (para la factura)"><input {...inp("nif")} onChange={(e) => set("nif", e.target.value.toUpperCase())} maxLength={12} /></Field>
            <Field label="Empresa / flota (opcional)"><input {...inp("company")} autoComplete="organization" /></Field>
            <Field label="Prefiero que me contactéis por" full>
              <Chips options={CONTACT_PREF} value={[d.contactPref]} onChange={(v) => set("contactPref", v[0] ?? "WhatsApp")} multi={false} />
            </Field>
            <Field label="Código promocional" hint="Ej.: BATERIA25" ><input {...inp("promo")} onChange={(e) => set("promo", e.target.value.toUpperCase())} /></Field>
          </fieldset>
        )}

        {step === 4 && (
          <div className="rx-grid">
            <h3 className="rx-legend">Revisa y confirma tu recepción</h3>
            <dl className="rx-summary rx-full">
              <div><dt>Vehículo</dt><dd>{normalizePlate(d.plate)} · {d.brand} {d.model}{d.year && ` (${d.year})`} · {d.km} km {d.fuel && `· ${d.fuel}`}</dd><button type="button" onClick={() => setStep(0)}>Editar</button></div>
              <div><dt>Servicio</dt><dd>{d.services.join(", ")}{d.description && <><br /><em>“{d.description}”</em></>}{d.lights.length > 0 && <><br />Testigos: {d.lights.join(", ")}</>}{d.photos.length > 0 && <><br />{d.photos.length} foto(s)</>}</dd><button type="button" onClick={() => setStep(1)}>Editar</button></div>
              <div><dt>Cita</dt><dd>{d.date && new Date(d.date + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} · {d.slot}<br />{labelOf(DROP_OFF, d.dropOff)} · {labelOf(BUDGET, d.budget)}</dd><button type="button" onClick={() => setStep(2)}>Editar</button></div>
              <div><dt>Cliente</dt><dd>{d.name} {d.surname} · {d.phone} · {d.email}{d.nif && ` · ${d.nif}`}</dd><button type="button" onClick={() => setStep(3)}>Editar</button></div>
            </dl>
            <Field label="Observaciones para recepción" full><textarea {...inp("notes")} rows={2} placeholder="Ej.: llevo el coche a primera hora y me recoge un compañero" /></Field>
            <div className="rx-field rx-full">
              <span className="rx-label">Firma de conformidad (opcional, agiliza la entrega)</span>
              <SignaturePad value={d.signature} onChange={(v) => set("signature", v)} />
            </div>
            <div className="rx-checks rx-full">
              <label className={errors.authorize ? "rx-invalid" : undefined}>
                <input type="checkbox" checked={d.authorize} onChange={(e) => set("authorize", e.target.checked)} />
                <span>Autorizo a IREAUTO 2000 a preparar la orden de trabajo y a realizar el diagnóstico del vehículo. Ninguna reparación se realizará sin mi aprobación del presupuesto{d.budget !== "avisar" ? `, salvo importes inferiores a ${d.budget} €` : ""}. *</span>
              </label>
              {errors.authorize && <span className="rx-error" role="alert">{errors.authorize}</span>}
              <label>
                <input type="checkbox" checked={d.valuables} onChange={(e) => set("valuables", e.target.checked)} />
                <span>Retiraré los objetos de valor del vehículo antes de entregarlo.</span>
              </label>
              <label className={errors.privacy ? "rx-invalid" : undefined}>
                <input type="checkbox" checked={d.privacy} onChange={(e) => set("privacy", e.target.checked)} />
                <span>He leído y acepto la <a href={bp("/politica-de-privacidad/")} target="_blank">política de privacidad</a>. Mis datos se usarán solo para gestionar esta recepción. *</span>
              </label>
              {errors.privacy && <span className="rx-error" role="alert">{errors.privacy}</span>}
              <label>
                <input type="checkbox" checked={d.marketing} onChange={(e) => set("marketing", e.target.checked)} />
                <span>Quiero recibir promociones del taller (opcional).</span>
              </label>
            </div>
          </div>
        )}

        {fail && (
          <p className="rx-fail" role="alert">
            {fail} <a href={waText()} target="_blank" rel="noopener">Enviar por WhatsApp</a>
          </p>
        )}

        <div className="rx-actions">
          {step > 0 ? <button type="button" className="dv-btn ire-btn-outline" onClick={back}>← Atrás</button> : <span />}
          <button type="submit" className="dv-btn dv-btn-solid" disabled={sending}>
            {step < 4 ? "Continuar →" : sending ? "Enviando…" : "Confirmar recepción"}
          </button>
        </div>
        <p className="rx-secure">🔒 Tus datos viajan cifrados y solo los ve el equipo de recepción del taller.</p>
      </form>
    </div>
  );
}
