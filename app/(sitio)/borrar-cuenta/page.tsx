import type { Metadata } from "next";
import { Apartado, CorreoLegal, PaginaLegal } from "@/components/site/Legal";
import { LEGAL } from "@/data/site";

export const metadata: Metadata = {
  title: "Borrar mi cuenta",
  description: "Cómo borrar tu cuenta de Soluciones en arquitectura e inmobiliaria, desde la app o por correo.",
  alternates: { canonical: "/borrar-cuenta" },
};

const asunto = encodeURIComponent("Quiero borrar mi cuenta");

// Google Play pide esta dirección: la persona debe poder pedir el borrado sin
// tener la app. Lo que dice es lo que hace `auth/borrar-cuenta` en el backend.
export default function BorrarCuenta() {
  return (
    <PaginaLegal
      miga="Borrar mi cuenta"
      titulo={<>Borrar mi <span className="serif">cuenta.</span></>}
      intro={<>Puedes borrar tu cuenta de la app y de la página cuando quieras. Es gratis y no se puede deshacer.</>}
    >
      <Apartado titulo="Desde la app">
        <p>Es lo más rápido: se borra en ese momento.</p>
        <ul>
          <li>Abre <b>Cuenta</b> y toca <b>Borrar mi cuenta</b>.</li>
          <li>Entra otra vez con Google o con Apple, para confirmar que eres tú.</li>
        </ul>
      </Apartado>

      <Apartado titulo="Sin la app">
        <p>Escribe a <a href={`mailto:${LEGAL.email}?subject=${asunto}`}>{LEGAL.email}</a> desde el correo con el que entras y pide que borremos tu cuenta. Te confirmamos en máximo 20 días hábiles.</p>
        <p>Si entras con usuario y contraseña, dinos también tu nombre y tu usuario.</p>
      </Apartado>

      <Apartado titulo="Qué se borra">
        <ul>
          <li>Tu nombre, tu correo y tu foto de la cuenta con la que entras.</li>
          <li>El permiso de Google Calendar, si lo diste.</li>
          <li>El registro de tus celulares para recibir avisos.</li>
        </ul>
      </Apartado>

      <Apartado titulo="Qué se conserva">
        <p>Si eres cliente, tu contrato, tus pagos, tus documentos y las fotos de tu obra se quedan con nosotros mientras el contrato esté vigente y el tiempo que pidan las leyes, por ejemplo las fiscales. Ya no podrás verlos con la cuenta borrada.</p>
        <p>Las casas que guardaste con el corazón viven solo en tu teléfono: se borran al quitar la app.</p>
        <p>Más detalles en el <a href="/privacidad">aviso de privacidad</a> o en <CorreoLegal />.</p>
      </Apartado>
    </PaginaLegal>
  );
}
