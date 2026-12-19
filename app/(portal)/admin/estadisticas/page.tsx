import { SoonCard } from "@/components/panel/ui";

export const metadata = { title: "Estadísticas" };

export default function Page() {
  return (
    <section className="view">
      <SoonCard
        icon="stats"
        title="Estadísticas"
        serif="de la página."
        text="Cómo le va a la página y a cada casa: visitas, clics a WhatsApp, de dónde llegan y qué casas interesan más. Como en el panel de Inmo Js."
        items={["Visitas por casa y por día", "Clics en WhatsApp y en Agendar visita", "Canales: Google, Facebook, directo", "Búsquedas en Google (Search Console)", "Casas con más interés y días en venta"]}
      />
    </section>
  );
}
