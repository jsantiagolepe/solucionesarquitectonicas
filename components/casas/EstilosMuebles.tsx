import { estilosDe, type Estilo, type FotoAmueblada } from "@/lib/amueblado";

/** "Vacía · Minimalista · Contemporáneo" para la foto que se está viendo. Si esa
    foto no tiene muebles (la fachada, un baño), un botón lleva a la primera que sí. */
export default function EstilosMuebles({ foto, estilo, elegir, irAMuebles }: { foto?: FotoAmueblada; estilo: Estilo | null; elegir: (e: Estilo | null) => void; irAMuebles?: () => void }) {
  if (!foto) return irAMuebles ? <div className="mb-op"><button type="button" data-medir="ver_amueblada" onClick={irAMuebles}>Ver la casa amueblada →</button></div> : null;
  return (
    <div className="mb-op" role="group" aria-label="Ver esta foto con muebles">
      <button type="button" aria-pressed={!estilo} onClick={() => elegir(null)}>Vacía</button>
      {estilosDe(foto).map(([e, nombre]) => (
        <button key={e} type="button" aria-pressed={estilo === e} data-medir={`muebles_${e}`} onClick={() => elegir(e)}>{nombre}</button>
      ))}
    </div>
  );
}
