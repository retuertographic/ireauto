import type { Metadata } from "next";
import { ReceptionWizard } from "@/components/sites/ireauto/reception/ReceptionWizard";
import { STEPS } from "@/components/sites/ireauto/reception/ReceptionPromo";
import { SITE, UP } from "@/lib/ireauto/site";

export const metadata: Metadata = {
  title: "Recepción online del vehículo en Tenerife - Taller Ireauto 2000",
  description:
    "Registra tu coche, furgoneta o vehículo industrial antes de llegar al Taller IREAUTO 2000 en Santa Cruz de Tenerife. Recepción online en 3 minutos: deja tu vehículo sin esperas.",
  alternates: { canonical: "/recepcion-online/" },
};

const BENEFITS = [
  { t: "Sin colas en el mostrador", d: "La orden de trabajo está preparada antes de que llegues." },
  { t: "Diagnóstico más rápido", d: "Con tu descripción y fotos el técnico sabe por dónde empezar." },
  { t: "Tú decides el presupuesto", d: "No reparamos nada sin tu aprobación (o el límite que fijes)." },
  { t: "Te avisamos por WhatsApp", d: "Confirmación de cita, presupuesto y aviso de vehículo listo." },
];

const FAQ = [
  { q: "¿La recepción online es una cita confirmada?", a: "Es una solicitud prioritaria: el equipo de recepción revisa la carga del taller y te confirma día y hora por el medio que elijas. Si el día elegido no está disponible, te proponemos el más cercano." },
  { q: "¿Qué vehículos puedo registrar?", a: "Turismos de cualquier marca, furgonetas y vehículos industriales (camiones y autobuses). Para el Laboratorio Diésel puedes indicar el servicio “Laboratorio diésel / inyectores”." },
  { q: "¿Cuánto tarda?", a: "Unos 3 minutos. Si dejas el formulario a medias, guardamos el borrador en tu navegador para que puedas continuar." },
  { q: "¿Tengo que pagar algo por adelantado?", a: "No. Solo te pedimos los datos para preparar la orden de trabajo. Recibirás el presupuesto antes de cualquier reparación." },
  { q: "¿Y si prefiero llamar?", a: `Por supuesto: taller ${SITE.phoneTaller.label}, o por WhatsApp. El horario del taller es ${SITE.hours.toLowerCase()}.` },
];

export default function ReceptionPage() {
  return (
    <>
      <section className="rx-hero" style={{ backgroundImage: `linear-gradient(110deg, rgba(23,23,40,.92) 0%, rgba(51,59,68,.82) 55%, rgba(193,15,27,.55) 100%), url("${UP("Taller-de-confianza-en-Tenerife-Ireauto-2000-home.jpg")}")` }}>
        <div className="rx-hero-inner">
          <p className="ire-rx-kicker">Taller IREAUTO 2000 · Santa Cruz de Tenerife</p>
          <h1>Recepción online<br />de tu vehículo</h1>
          <p className="rx-hero-lead">Registra tu coche antes de llegar. Cuando vengas, entregas las llaves y te vas: <strong>sin esperas en el mostrador</strong>.</p>
          <ul className="rx-hero-points">
            <li>3 minutos</li><li>Turismos, furgonetas e industriales</li><li>Confirmación por WhatsApp</li>
          </ul>
          <a href="#formulario" className="dv-btn dv-btn-solid">Empezar ahora</a>
        </div>
      </section>

      <section className="rx-how" id="como-funciona" aria-labelledby="como-title">
        <div className="ire-rx-wrap">
          <h2 id="como-title" className="rx-section-title">Cómo funciona</h2>
          <ol className="ire-rx-steps ire-rx-steps-light">
            {STEPS.map((s) => (
              <li key={s.n}><span className="ire-rx-n">{s.n}</span><h3>{s.title}</h3><p>{s.text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="rx-main" id="formulario" aria-label="Formulario de recepción online">
        <div className="rx-layout">
          <ReceptionWizard />
          <aside className="rx-aside">
            <div className="rx-aside-card">
              <h3>Ventajas</h3>
              <ul className="rx-benefits">
                {BENEFITS.map((b) => <li key={b.t}><strong>{b.t}</strong><span>{b.d}</span></li>)}
              </ul>
            </div>
            <div className="rx-aside-card rx-aside-dark">
              <h3>¿Dudas?</h3>
              <p>Taller: <a href={`tel:${SITE.phoneTaller.tel}`}>{SITE.phoneTaller.label}</a></p>
              <p>Lab Diésel (WhatsApp): <a href={`https://wa.me/${SITE.whatsapp[1].phone}`} target="_blank" rel="noopener">687 739 900</a></p>
              <p><a href={`mailto:${SITE.emailRecepcion}`}>{SITE.emailRecepcion}</a></p>
              <p className="rx-small">{SITE.hours}</p>
              <p className="rx-small">{SITE.address.join(" · ")}</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="rx-faq" aria-labelledby="faq-title">
        <div className="ire-rx-wrap">
          <h2 id="faq-title" className="rx-section-title">Preguntas frecuentes</h2>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }}
      />
    </>
  );
}
