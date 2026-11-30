import Link from "next/link";
import { RECEPTION_PATH } from "@/lib/ireauto/site";

export default function NotFound() {
  return (
    <section className="ire-404">
      <h1>Página no encontrada</h1>
      <p>La página que buscas no existe o ha cambiado de dirección.</p>
      <div className="rx-actions rx-actions-center">
        <Link href="/" className="dv-btn dv-btn-solid">Volver al inicio</Link>
        <a href={RECEPTION_PATH} className="dv-btn ire-btn-outline">Recepción online</a>
      </div>
    </section>
  );
}
