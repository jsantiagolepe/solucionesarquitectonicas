import type { Metadata } from "next";
import { Apartado, CorreoLegal, PaginaLegal } from "@/components/site/Legal";
import { LEGAL, SITE, TELEFONO, waLink } from "@/data/site";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Reglas para usar la página, la app, el portal de clientes y el panel de Soluciones en arquitectura e inmobiliaria.",
  alternates: { canonical: "/terminos" },
};

export default function Terminos() {
  return (
    <PaginaLegal
      miga="Términos de uso"
      titulo={<>Términos <span className="serif">de uso.</span></>}
      intro={<>Estas son las reglas para usar {SITE.url.replace("https://", "")}, nuestra app para iPhone y Android, el portal de clientes y el panel. Al usarlos, las aceptas.</>}
    >
      <Apartado titulo="Quiénes somos">
        <p>El sitio es de <b>{LEGAL.responsable}</b>, que opera como {SITE.name}, con domicilio en {LEGAL.domicilio}. Contacto: <CorreoLegal /> o WhatsApp <a href={waLink()} target="_blank" rel="noopener">{TELEFONO}</a>.</p>
      </Apartado>

      <Apartado titulo="Para qué sirve el sitio">
        <ul>
          <li><b>Página pública:</b> nuestros proyectos y las casas en venta.</li>
          <li><b>Portal de clientes:</b> el avance, las fotos, los pagos y los documentos de tu obra.</li>
          <li><b>Panel y portal de obra:</b> herramientas de trabajo de nuestro equipo, con un tablero de tareas que se puede conectar al calendario de cada persona.</li>
        </ul>
      </Apartado>

      <Apartado titulo="Casas, precios e imágenes">
        <p>Las fichas de las casas son informativas. Precios, disponibilidad, medidas y acabados pueden cambiar; confírmalos con nosotros antes de decidir. Los renders muestran cómo se proyecta la casa y pueden tener diferencias con la obra terminada.</p>
        <p>La calculadora de crédito da una estimación. El monto, la tasa y la aprobación los decide cada banco o institución.</p>
        <p>Lo que nos obliga a ambos es el contrato que firmemos. Si algo del sitio es distinto a tu contrato, vale el contrato. Nada de esto limita los derechos que la ley te da como consumidor.</p>
      </Apartado>

      <Apartado titulo="Tu cuenta">
        <ul>
          <li>Puedes entrar con Google, con Apple o con el usuario y la contraseña que te demos. Nosotros decidimos qué acceso tiene cada cuenta.</li>
          <li>Puedes <a href="/borrar-cuenta">borrar tu cuenta</a> cuando quieras.</li>
          <li>Tu acceso es personal. No lo compartas y avísanos si crees que alguien más lo usó.</li>
          <li>Podemos quitar el acceso a quien ya no trabaje con nosotros, a quien ya no tenga una obra o a quien no cumpla estas reglas.</li>
        </ul>
      </Apartado>

      <Apartado titulo="Lo que no se permite">
        <p>Entrar a información que no es tuya, intentar dañar el sitio o saltarte su seguridad, subir contenido ilegal o de otras personas sin permiso, o copiar el sitio de forma masiva.</p>
      </Apartado>

      <Apartado titulo="Fotos, planos y diseños">
        <p>Los planos, renders, fotos, textos y la marca del sitio son nuestros o los usamos con permiso. Puedes verlos y compartir el enlace, pero no usarlos en otros proyectos o anuncios sin nuestra autorización por escrito. Lo que tu contrato diga sobre los planos de tu casa se respeta.</p>
      </Apartado>

      <Apartado titulo="Servicios de otras empresas">
        <p>El sitio se apoya en servicios como Google, Apple y WhatsApp, que tienen sus propias reglas. La app se descarga de App Store o Google Play, que también tienen las suyas; Apple y Google no responden por ella ni le dan soporte. Conectar tu calendario es opcional y puedes desconectarlo cuando quieras desde el Tablero.</p>
      </Apartado>

      <Apartado titulo="Si algo falla">
        <p>Procuramos que el sitio funcione siempre y que la información esté al día, pero puede haber interrupciones o errores. Si ves uno, avísanos y lo corregimos.</p>
      </Apartado>

      <Apartado titulo="Tus datos">
        <p>Cómo cuidamos tus datos está en el <a href="/privacidad">aviso de privacidad</a>.</p>
      </Apartado>

      <Apartado titulo="Cambios y leyes que aplican">
        <p>Si cambiamos estos términos, publicamos aquí la nueva versión con su fecha. Se rigen por las leyes de México y, si hubiera un desacuerdo que no podamos resolver hablando, por los tribunales de Colima, Colima. También puedes acudir a la Profeco.</p>
      </Apartado>
    </PaginaLegal>
  );
}
