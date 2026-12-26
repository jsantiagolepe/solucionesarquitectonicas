import type { Metadata } from "next";
import { Apartado, CorreoLegal, PaginaLegal } from "@/components/site/Legal";
import { LEGAL, SITE } from "@/data/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Qué datos personales usa Soluciones en arquitectura e inmobiliaria, para qué, y cómo pedir que se corrijan o se borren.",
  alternates: { canonical: "/privacidad" },
};

// Este texto describe lo que el sistema hace de verdad. Si cambia lo que se
// guarda (por ejemplo, GPS en las fotos), hay que cambiarlo aquí también.
export default function Privacidad() {
  return (
    <PaginaLegal
      miga="Aviso de privacidad"
      titulo={<>Aviso de <span className="serif">privacidad.</span></>}
      intro={<>Aquí te decimos qué datos tuyos usamos en {SITE.url.replace("https://", "")} y en nuestra app para iPhone y Android, para qué los usamos y cómo pedirnos que los corrijamos o los borremos. No vendemos tus datos ni los usamos para mostrarte publicidad.</>}
    >
      <Apartado titulo="Quién es responsable">
        <p><b>{LEGAL.responsable}</b>, que opera como {SITE.name}, con domicilio en {LEGAL.domicilio}, es responsable de tus datos personales.</p>
        <p>Para cualquier asunto sobre tus datos, escribe a <CorreoLegal />.</p>
      </Apartado>

      <Apartado titulo="Qué datos usamos">
        <ul>
          <li><b>Si solo visitas la página o la app:</b> no te pedimos datos. En la página llevamos una estadística anónima; abajo te decimos qué cuenta.</li>
          <li><b>Si llenas el formulario de contacto o pides una cotización:</b> guardamos tu nombre, lo que buscas, tu mensaje y tu teléfono (si lo escribes), para responderte. En la cotización, también las medidas y la zona de tu terreno, si las escribes. Después puedes seguir la plática por WhatsApp.</li>
          <li><b>Si entras al portal o al panel:</b> tu nombre, tu correo, tu foto de perfil (si entras con Google) y la fecha de tu último acceso. Si entras con Apple, también un identificador que Apple nos da. Si usas usuario y contraseña, la contraseña se guarda cifrada y nadie puede leerla.</li>
          <li><b>Si eres cliente:</b> además, teléfono, domicilio, RFC, datos de tu contrato, pagos, documentos, y avance y fotos de tu obra.</li>
          <li><b>Si trabajas con nosotros en una obra:</b> además, teléfono, obras asignadas, y las fotos y comentarios que subes, con fecha, hora y, si lo permites, el lugar donde tomaste cada foto.</li>
        </ul>
        <p>El monto de tu contrato y tus pagos son datos patrimoniales: los usamos solo para cumplir tu contrato. No pedimos datos sensibles, como salud, religión u opiniones políticas.</p>
      </Apartado>

      <Apartado titulo="Para qué los usamos">
        <ul>
          <li>Darte acceso y saber qué puedes ver: el panel, tus obras asignadas o tu propia obra.</li>
          <li>Llevar tu proyecto: contrato, avance, pagos, documentos y entrega.</li>
          <li>Responderte cuando nos escribes.</li>
          <li>Organizar las tareas de nuestro equipo.</li>
          <li>Saber, sin identificar a nadie, qué partes de la página sirven más, para mejorarla.</li>
          <li>Cuidar la seguridad del sitio y cumplir obligaciones legales.</li>
        </ul>
        <p>Todos estos usos son necesarios para el servicio que nos pides. No usamos tus datos para mercadotecnia; si algún día quisiéramos hacerlo, te pediríamos permiso antes.</p>
      </Apartado>

      <Apartado titulo="Entrar con Google o con Apple">
        <p>Si entras con <b>Google</b>, recibimos tu nombre, tu correo y tu foto de perfil. Si entras con <b>Apple</b>, recibimos un identificador, tu correo (o el correo privado que Apple crea si eliges ocultarlo) y tu nombre, si decides compartirlo.</p>
        <p>Nunca recibimos tu contraseña de Google ni de Apple. Usamos estos datos solo para reconocerte y darte acceso.</p>
      </Apartado>

      <Apartado titulo="La app" id="app">
        <ul>
          <li><b>Avisos:</b> si los aceptas, guardamos el identificador que Apple o Google le da a la app en tu celular, para mandarte los avisos que elijas. Los apagas en Cuenta, en Avisos. Al cerrar sesión, ese celular deja de recibir lo de tu cuenta, y si pasan 9 meses sin abrir la app se borra solo.</li>
          <li><b>Cámara y fotos:</b> solo las usa nuestro equipo, para subir fotos de una obra o de una casa en venta. La app recibe únicamente las fotos que se eligen. Antes de subirlas les quita los datos ocultos.</li>
          <li><b>Ubicación:</b> también es solo para nuestro equipo. Se lee en dos momentos: cuando un residente toma una foto de avance, para saber si se tomó en la obra, y cuando un administrador toca “Estoy aquí” para marcar una obra o un fraccionamiento en el mapa. No se lee con la app cerrada ni se sigue el recorrido de nadie. El lugar de una foto lo ven solo los administradores, no el cliente. Si no das permiso, la foto se sube igual.</li>
          <li><b>Lo que se queda en tu teléfono:</b> las casas que guardas, lo que escribes antes de enviarlo y una copia de lo último que viste, para verlo sin internet. Se borra al quitar la app; lo de tu cuenta, al cerrar sesión.</li>
          <li><b>Lo que no hace:</b> no lee tus contactos, no te sigue entre apps y no tiene publicidad.</li>
        </ul>
        <p>Para borrar tu cuenta, ve a <a href="/borrar-cuenta">Borrar mi cuenta</a>.</p>
      </Apartado>

      <Apartado titulo="Google Calendar" id="google-calendar">
        <p>Es opcional y solo para nuestro equipo. Si conectas tu Google Calendar desde el Tablero:</p>
        <ul>
          <li><b>Qué hacemos:</b> creamos en tu cuenta un calendario aparte, “Tareas · Soluciones en arquitectura”, y ahí ponemos, movemos y quitamos tus tareas con fecha.</li>
          <li><b>Qué no podemos hacer:</b> ver, cambiar ni borrar tus otros calendarios o sus eventos. El permiso que pedimos solo alcanza al calendario que nosotros creamos.</li>
          <li><b>Qué guardamos:</b> el permiso que nos das, cifrado, el correo de la cuenta conectada y el identificador de ese calendario.</li>
          <li><b>Con quién lo compartimos:</b> con nadie. No lo vendemos, no lo usamos para publicidad ni para entrenar inteligencia artificial.</li>
          <li><b>Cómo quitarlo:</b> con “Desconectar” en el Tablero. Se borra el permiso que guardamos y le pedimos a Google que lo cancele y que quite ese calendario. También puedes quitar el acceso en <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener">tu cuenta de Google</a>.</li>
        </ul>
        <p>El uso que hacemos de la información recibida de las API de Google cumple la <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener">Política de datos de usuario de los servicios de API de Google</a>, incluidos los requisitos de uso limitado.</p>
      </Apartado>

      <Apartado titulo="Google Drive" id="google-drive">
        <p>Solo lo usa nuestro negocio, con su propia cuenta de Google, para guardar los videos y las imágenes que publicamos en redes sociales:</p>
        <ul>
          <li><b>Qué hacemos:</b> creamos una carpeta en ese Drive y ahí guardamos, movemos y quitamos los archivos que subimos desde el panel.</li>
          <li><b>Qué no podemos hacer:</b> ver, cambiar ni borrar los demás archivos de esa cuenta. El permiso solo alcanza a lo que nosotros mismos creamos.</li>
          <li><b>Qué guardamos:</b> el permiso, cifrado, el correo de la cuenta conectada y los identificadores de esa carpeta y sus archivos. No los compartimos ni los usamos para publicidad ni para entrenar inteligencia artificial.</li>
          <li><b>Cómo quitarlo:</b> con “Desconectar” en Multimedia, o en <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener">tu cuenta de Google</a>. Los archivos se quedan en Drive.</li>
        </ul>
        <p>También aquí cumplimos la política de datos de usuario y los requisitos de uso limitado de Google.</p>
      </Apartado>

      <Apartado titulo="Calendario del iPhone">
        <p>También es opcional y para nuestro equipo. Activa un enlace privado que muestra tus tareas en el calendario de tu iPhone, iPad o Mac. No nos da acceso a tu calendario. Quien tenga el enlace puede ver esas tareas, así que no lo compartas; con “Apagar enlace” deja de servir.</p>
      </Apartado>

      <Apartado titulo="Con quién los compartimos">
        <p>No vendemos ni rentamos tus datos. Los guardamos y procesamos con proveedores que trabajan por encargo nuestro, algunos fuera de México: Vercel (la página), Hostinger (el servidor), Cloudinary (las fotos), el servicio de nuestra base de datos, y Apple y Google (Firebase) para entregar los avisos al celular.</p>
        <p>Si eres cliente, para escriturar o tramitar tu crédito puede hacer falta compartir datos con la notaría, el banco o el Infonavit. Lo hacemos solo para ese trámite y contigo enterado. También los entregamos cuando una autoridad competente lo ordena conforme a la ley.</p>
      </Apartado>

      <Apartado titulo="Cuánto tiempo los guardamos">
        <p>Mientras tengas cuenta, contrato u obra con nosotros, y después el tiempo que pidan las leyes, por ejemplo las fiscales. Cuando ya no hacen falta, los borramos. Si solo tenías una cuenta de acceso, puedes <a href="/borrar-cuenta">borrarla</a> cuando quieras.</p>
      </Apartado>

      <Apartado titulo="Tus derechos" id="derechos">
        <p>Puedes pedirnos ver tus datos, corregirlos, borrarlos u oponerte a que los usemos (derechos ARCO). También puedes retirar tu permiso o pedir que limitemos su uso. Es gratis. Escribe a <CorreoLegal /> con:</p>
        <ul>
          <li>Tu nombre y un correo o domicilio para responderte.</li>
          <li>Una identificación. Si lo pide otra persona por ti, el documento que la autoriza.</li>
          <li>Qué quieres que hagamos y con qué datos.</li>
        </ul>
        <p>Te respondemos en máximo 20 días hábiles y, si procede, lo hacemos en los 15 días hábiles siguientes. La ley permite ampliar cada plazo una sola vez, por un periodo igual, cuando se justifica. Hay datos que quizá debamos conservar, como los de un contrato vigente; si es así, te explicamos por qué.</p>
        <p>Si no quedas conforme, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno.</p>
      </Apartado>

      <Apartado titulo="Estadística de la página" id="estadistica">
        <p>Contamos las visitas nosotros mismos, sin Google Analytics ni otras empresas de publicidad:</p>
        <ul>
          <li><b>Qué contamos:</b> las páginas que se abren, los botones que se tocan, el tiempo que la página está a la vista, si se entra desde celular, tablet o computadora, desde qué página, red social o publicación se llegó y la ciudad aproximada.</li>
          <li><b>Cómo contamos personas:</b> tu dirección de internet (IP) y tu navegador se convierten en un código que cambia cada día y no permite saber quién eres ni si regresas otro día. No guardamos la IP.</li>
          <li><b>En tu navegador:</b> se queda por qué enlace llegaste, y se usa solo durante 30 minutos. No es una cookie.</li>
          <li><b>Cuánto dura:</b> se borra sola a los 36 meses.</li>
          <li><b>Cómo evitarlo:</b> activa “No rastrear” o el Control Global de Privacidad (GPC) en tu navegador y no te contamos.</li>
        </ul>
      </Apartado>

      <Apartado titulo="Cookies">
        <p>Usamos solo las cookies necesarias para mantener tu sesión abierta y conectar tu calendario. No usamos cookies de publicidad ni de estadística.</p>
        <p>El mapa de nuestra oficina y los botones para entrar con Google y Apple son de esas empresas, que pueden usar sus propias cookies según sus políticas.</p>
      </Apartado>

      <Apartado titulo="Cambios a este aviso">
        <p>Si cambiamos este aviso, publicamos la nueva versión aquí, con su fecha. Si el cambio afecta para qué usamos tus datos, te avisamos por correo o al entrar al portal.</p>
      </Apartado>
    </PaginaLegal>
  );
}
