import { SoonCard } from "@/components/panel/ui";

export const metadata = { title: "Documentación" };

export default function Page() {
  return (
    <section className="view">
      <SoonCard
        icon="documentos"
        title="Documentación"
        serif="para el cliente."
        text="Los formatos que se le dan al comprador, llenos con sus datos y los de la casa, listos para imprimir o mandar por WhatsApp. Viene del panel de Inmo Js."
        items={["Formato de apartado", "Recibo y devolución de anticipo", "Contrato de compraventa / de obra", "Expediente del cliente con su INE", "Folio y registro de cada documento emitido"]}
      />
    </section>
  );
}
