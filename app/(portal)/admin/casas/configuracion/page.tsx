import LogosManager from "@/components/panel/LogosManager";
import { PageHead } from "@/components/panel/ui";
import { getLogos } from "@/lib/panel/logos-servidor";

export const metadata = { title: "Logos para fotos" };

export default async function Page() {
  const config = await getLogos();
  return (
    <section className="view">
      <PageHead kicker="Casas en venta · Configuración" title="Logos" serif="para fotos." sub="El logo por defecto se pone solo en las fotos nuevas de las casas. Antes de subirlas puedes moverlo, cambiarlo o quitarlo foto por foto." />
      <LogosManager config={config} />
    </section>
  );
}
