import Link from "next/link";
import { notFound } from "next/navigation";
import CasaForm from "@/components/panel/CasaForm";
import { PageHead } from "@/components/panel/ui";
import { getIaMuebles } from "@/lib/panel/amueblado-servidor";
import { getLogos } from "@/lib/panel/logos-servidor";
import { panelJson, panelLista } from "@/lib/panel/session";
import { ESTADO_CASA, type Casa, type Colonia } from "@/lib/panel/tipos";

export const metadata = { title: "Editar casa" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  // /todas incluye las ocultas (el detalle público no las da).
  const [casas, colonias, logos, ia] = await Promise.all([panelJson<Casa[]>("/todas"), panelLista<Colonia>("/colonias"), getLogos(), getIaMuebles()]);
  const casa = casas.find((c) => c._id === id);
  if (!casa) notFound();
  return (
    <section className="view">
      <PageHead kicker={`${casa.code} · ${ESTADO_CASA[casa.saleStatus]?.label ?? ""}`} title={casa.title} sub="Los cambios se ven en la página al guardar.">
        {casa.status !== false && <a className="btn sm line" href={`/casas/${casa.slug}`} target="_blank" rel="noopener">Ver ficha <i>↗</i></a>}
        <Link className="btn sm line" href="/admin/casas">Inventario <i>←</i></Link>
      </PageHead>
      <CasaForm key={casa._id} casa={casa} existentes={[]} orden={casa.order ?? 0} colonias={colonias.datos} logos={logos} ia={ia} />
    </section>
  );
}
