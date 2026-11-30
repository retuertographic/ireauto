/** Online vehicle reception: shared data model, options and validation (client + API). */

export const SERVICES = [
  "Revisión / mantenimiento",
  "Cambio de aceite y filtros",
  "Diagnosis de avería",
  "Pre-ITV / pasar la ITV",
  "Laboratorio diésel / inyectores",
  "Frenos",
  "Kit de distribución",
  "Batería",
  "Aire acondicionado",
  "Neumáticos",
  "Embrague / transmisión",
  "Electricidad / electrónica",
  "Revisión de tacógrafo",
  "Chapa y pintura",
  "Limpieza con ozono",
  "Descarbonización motor",
  "Otro",
] as const;

export const WARNING_LIGHTS = ["Motor / check", "Aceite", "Batería", "Frenos / ABS", "Airbag", "Temperatura", "Precalentamiento / AdBlue", "Ninguno"] as const;

export const VEHICLE_TYPES = ["Turismo", "Furgoneta", "Vehículo industrial / camión", "Autobús", "Otro"] as const;
export const FUELS = ["Gasolina", "Diésel", "Híbrido", "Eléctrico", "GLP / GNC"] as const;
export const SLOTS = ["Primera hora (07:30 – 09:00)", "Media mañana (09:00 – 12:00)", "Mediodía (12:00 – 14:00)", "Tarde (14:00 – 16:30)"] as const;
export const DROP_OFF = [
  { v: "recepcion", label: "Dejo el vehículo en el taller", hint: "Entregas las llaves en recepción y te avisamos al terminar." },
  { v: "espera", label: "Espero en el taller", hint: "Para trabajos rápidos (aceite, batería, pre-ITV…), si la carga de trabajo lo permite." },
  { v: "sustitucion", label: "Necesito vehículo de sustitución", hint: "Te ofrecemos alquiler con AIVALU Rent a Car, nuestro rent a car de confianza." },
] as const;
export const BUDGET = [
  { v: "avisar", label: "Avisadme antes de cualquier reparación" },
  { v: "300", label: "Autorizo reparaciones hasta 300 €" },
  { v: "600", label: "Autorizo reparaciones hasta 600 €" },
] as const;
export const CONTACT_PREF = ["WhatsApp", "Llamada", "Email"] as const;

export interface ReceptionData {
  // vehicle
  plate: string;
  vehicleType: string;
  brand: string;
  model: string;
  year: string;
  km: string;
  fuel: string;
  vin: string;
  // service
  services: string[];
  description: string;
  lights: string[];
  photos: string[]; // data URLs (compressed client-side)
  // appointment
  date: string;
  slot: string;
  dropOff: string;
  budget: string;
  // customer
  name: string;
  surname: string;
  phone: string;
  email: string;
  nif: string;
  company: string;
  contactPref: string;
  promo: string;
  // confirmation
  notes: string;
  valuables: boolean;
  privacy: boolean;
  authorize: boolean;
  marketing: boolean;
  signature: string; // data URL
}

export const EMPTY: ReceptionData = {
  plate: "", vehicleType: "Turismo", brand: "", model: "", year: "", km: "", fuel: "", vin: "",
  services: [], description: "", lights: [], photos: [],
  date: "", slot: "", dropOff: "recepcion", budget: "avisar",
  name: "", surname: "", phone: "", email: "", nif: "", company: "", contactPref: "WhatsApp", promo: "",
  notes: "", valuables: false, privacy: false, authorize: false, marketing: false, signature: "",
};

export const normalizePlate = (p: string) => p.toUpperCase().replace(/[^A-Z0-9]/g, "");
/** Spanish plates: current (0000BBB), provincial (TF0000AB / TF000000) and special formats; we only require 4–10 alphanumerics. */
export const plateOk = (p: string) => /^[A-Z0-9]{4,10}$/.test(normalizePlate(p));
export const phoneOk = (p: string) => /^(\+?\d[\d\s-]{7,15})$/.test(p.trim());
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

export type Errors = Partial<Record<keyof ReceptionData, string>>;

export function validateStep(step: number, d: ReceptionData): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!plateOk(d.plate)) e.plate = "Introduce una matrícula válida";
    if (!d.brand.trim()) e.brand = "Indica la marca";
    if (!d.model.trim()) e.model = "Indica el modelo";
    if (!/^\d{1,7}$/.test(d.km.replace(/\D/g, "")) ) e.km = "Indica los kilómetros aproximados";
  }
  if (step === 1) {
    if (!d.services.length) e.services = "Selecciona al menos un servicio";
    if (d.description.trim().length < 5 && (d.services.includes("Diagnosis de avería") || d.services.includes("Otro"))) e.description = "Cuéntanos brevemente qué le ocurre al vehículo";
  }
  if (step === 2) {
    if (!d.date) e.date = "Elige un día";
    else {
      const day = new Date(d.date + "T12:00:00").getDay();
      if (day === 0 || day === 6) e.date = "El taller abre de lunes a viernes";
      if (new Date(d.date + "T23:59:59") < new Date()) e.date = "Elige una fecha futura";
    }
    if (!d.slot) e.slot = "Elige una franja horaria";
  }
  if (step === 3) {
    if (d.name.trim().length < 2) e.name = "Indica tu nombre";
    if (!phoneOk(d.phone)) e.phone = "Teléfono no válido";
    if (!emailOk(d.email)) e.email = "Email no válido";
  }
  if (step === 4) {
    if (!d.privacy) e.privacy = "Debes aceptar la política de privacidad";
    if (!d.authorize) e.authorize = "Necesitamos tu autorización para preparar la orden de trabajo";
  }
  return e;
}

export function validateAll(d: ReceptionData): Errors {
  return [0, 1, 2, 3, 4].reduce((acc, s) => ({ ...acc, ...validateStep(s, d) }), {} as Errors);
}

export const labelOf = <T extends { v: string; label: string }>(list: readonly T[], v: string) => list.find((x) => x.v === v)?.label ?? v;

export function summaryLines(d: ReceptionData, ref?: string): string[] {
  return [
    ref ? `Recepción online ${ref}` : "Recepción online",
    `Vehículo: ${normalizePlate(d.plate)} · ${d.brand} ${d.model}${d.year ? ` (${d.year})` : ""} · ${d.km} km${d.fuel ? ` · ${d.fuel}` : ""} · ${d.vehicleType}`,
    `Servicios: ${d.services.join(", ")}`,
    d.description ? `Descripción: ${d.description}` : "",
    d.lights.length ? `Testigos: ${d.lights.join(", ")}` : "",
    `Cita preferida: ${d.date} · ${d.slot}`,
    `Entrega: ${labelOf(DROP_OFF, d.dropOff)} · Presupuesto: ${labelOf(BUDGET, d.budget)}`,
    `Cliente: ${d.name} ${d.surname} · ${d.phone} · ${d.email}${d.nif ? ` · NIF ${d.nif}` : ""}${d.company ? ` · ${d.company}` : ""}`,
    `Contacto preferido: ${d.contactPref}${d.promo ? ` · Código promo: ${d.promo}` : ""}`,
    d.notes ? `Observaciones: ${d.notes}` : "",
    d.photos.length ? `Fotos adjuntas: ${d.photos.length}` : "",
  ].filter(Boolean);
}
