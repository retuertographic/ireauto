/* eslint-disable @next/next/no-img-element */
import { RECEPTION_PATH, UP } from "@/lib/ireauto/site";

export const STEPS = [
  { n: "01", title: "Registra tu vehículo", text: "Matrícula, kilómetros y lo que le pasa. Puedes adjuntar fotos del testigo o del daño. Menos de 3 minutos." },
  { n: "02", title: "Te confirmamos la cita", text: "Recepción revisa tu solicitud y te confirma día y hora por WhatsApp, llamada o email." },
  { n: "03", title: "Deja el coche y las llaves", text: "Tu orden de trabajo ya está preparada: llegas, entregas las llaves y te vas. Sin colas en el mostrador." },
  { n: "04", title: "Presupuesto y aviso", text: "Te enviamos el diagnóstico y el presupuesto para tu aprobación, y te avisamos cuando el vehículo esté listo." },
];

/** Home block styled like the existing "LAB DIÉSEL IREAUTO" section (slate background, outlined cards). */
export function ReceptionHomeBlock() {
  return (
    <section className="ire-rx-home" id="recepcion-online" aria-labelledby="rx-home-title">
      <div className="ire-rx-wrap">
        <div className="ire-rx-head">
          <div>
            <p className="ire-rx-kicker">Nuevo servicio Taller IREAUTO</p>
            <h2 id="rx-home-title">Recepción online<br />del vehículo</h2>
            <p className="ire-rx-lead">
              Registra tu coche, furgoneta o vehículo industrial antes de venir al taller. Cuando llegues, tu orden de trabajo ya estará preparada:
              entregas las llaves y listo.
            </p>
            <div className="ire-rx-actions">
              <a href={RECEPTION_PATH} className="dv-btn dv-btn-solid">Iniciar recepción online</a>
              <a href={`${RECEPTION_PATH}#como-funciona`} className="dv-btn ire-btn-ghost">Cómo funciona</a>
            </div>
          </div>
          <img src={UP("Nuevo-Laboratorio-Diesel-en-Santa-Cruz-de-Tenerife-tag.png")} alt="" className="ire-rx-tag" width={220} height={220} loading="lazy" />
        </div>
        <ol className="ire-rx-steps">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="ire-rx-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Red band shown at the end of service pages and posts. */
export function ReceptionBand() {
  return (
    <section className="ire-rx-band" aria-label="Recepción online">
      <div className="ire-rx-band-inner">
        <div>
          <h2>¿Traes tu vehículo al taller?</h2>
          <p>Haz la recepción online en 3 minutos y entrégalo sin esperas. Te confirmamos la cita por WhatsApp.</p>
        </div>
        <a href={RECEPTION_PATH} className="dv-btn">Recepción online</a>
      </div>
    </section>
  );
}
