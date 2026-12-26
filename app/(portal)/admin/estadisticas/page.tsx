import Link from "next/link";
import GraficaVisitas from "@/components/panel/GraficaVisitas";
import { ErrorBand, Foto, Kpi, PageHead, Vacio } from "@/components/panel/ui";
import { PERIODOS, cambio, duracion, lugarDe, nombreDe, numero, periodoDe, porciento, separarAcciones, type Estadisticas, type Totales } from "@/lib/panel/estadisticas";
import { isRedirect, panelJson } from "@/lib/panel/session";

export const metadata = { title: "Estadísticas" };

async function leer(dias: number): Promise<{ e: Estadisticas | null; error: string | null }> {
  try {
    const e = await panelJson<Estadisticas>(`/estadisticas?dias=${dias}`);
    return e?.totales ? { e, error: null } : { e: null, error: "falta publicar el backend" };
  } catch (error) {
    if (isRedirect(error)) throw error;
    return { e: null, error: (error as Error).message };
  }
}

/** Lista con barras: nombre, barra y un número. La más larga marca el tamaño de las
    demás; con `total` son porcentajes y la barra llena es el 100%. */
function Barras({ titulo, nota, filas, total }: { titulo: string; nota: string; total?: number; filas: { nombre: string; valor: number; detalle?: string }[] }) {
  const max = total || Math.max(1, ...filas.map((f) => f.valor));
  return (
    <div className="card">
      <div className="ch"><h3>{titulo}</h3><span className="mono es-n">{nota}</span></div>
      {filas.length === 0 ? <p className="es-v">Todavía nada en este periodo.</p> : (
        <ul className="es-l">
          {filas.map((f) => (
            <li key={f.nombre} title={f.detalle}>
              <span>{f.nombre}</span>
              <b>{total ? porciento(f.valor, total) : numero(f.valor)}</b>
              <i><u style={{ width: `${(f.valor / max) * 100}%` }} /></i>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const [dias, , contra] = periodoDe((await searchParams).dias);
  const { e, error } = await leer(dias);
  return (
    <section className="view">
      <PageHead title="Estadísticas" serif="de la página." sub="Cuántas personas entran, qué casas ven y qué tocan.">
        <nav className="seg" aria-label="Periodo">
          {PERIODOS.map(([d, nombre]) => (
            <Link key={d} href={`/admin/estadisticas?dias=${d}`} className={d === dias ? "on" : ""} aria-current={d === dias ? "page" : undefined}>{nombre}</Link>
          ))}
        </nav>
      </PageHead>
      <ErrorBand error={error} />
      {e && (e.totales.personas === 0
        ? <Vacio title="Sin visitas en este periodo" text="En cuanto alguien abra la página, aquí se verá." />
        : <Tablero e={e} contra={contra} />)}
      <p className="es-pie">
        “Personas” son personas distintas por día: quien vuelve otro día cuenta otra vez. No se cuentan los robots ni los equipos donde se ha abierto este panel;
        para probar, entra a la página en una ventana privada.
      </p>
    </section>
  );
}

function Tablero({ e, contra }: { e: Estadisticas; contra: string }) {
  const { personas } = e.totales;
  const { menu, botones } = separarAcciones(e.acciones);
  const contraAntes = (k: keyof Totales) => {
    const c = cambio(e.totales[k], e.anterior[k]);
    return c && <><span className={c.tono}>{c.texto}</span> contra {contra}</>;
  };
  const dePersonas = (n: number) => `${numero(n)} ${n === 1 ? "persona" : "personas"}`;
  return (
    <>
      <div className="grid kpis">
        <Kpi dark label="Personas" value={numero(personas)} sub={contraAntes("personas") ?? "Entraron a la página"} />
        <Kpi label="Páginas vistas" value={numero(e.totales.vistas)} sub={contraAntes("vistas") ?? `${(e.totales.vistas / personas).toFixed(1)} por persona`} />
        <Kpi label="Vistas a casas" value={numero(e.totales.vistasCasas)} sub={contraAntes("vistasCasas") ?? "Fichas de casas abiertas"} />
        <Kpi label="Contactos" value={numero(e.totales.contactos)} sub={contraAntes("contactos") ?? "WhatsApp, formulario o correo"} />
      </div>

      <div className="es-s"><GraficaVisitas unidad={e.serie.unidad} puntos={e.serie.puntos} /></div>

      <div className="card es-s">
        <div className="ch"><h3>Casas en venta</h3><span className="mono es-n">De más a menos vistas</span></div>
        {e.casas.length === 0 ? <p className="es-v">No hay casas publicadas.</p> : (
          <div className="scroll">
            <table className="t es-casas">
              <thead><tr><th>Casa</th><th className="r">Personas</th><th className="r">Vistas</th><th className="r">Tiempo promedio</th><th className="r">Contactos</th><th className="r">Compartida</th></tr></thead>
              <tbody>
                {e.casas.map((c) => (
                  <tr key={c.slug}>
                    <td>
                      <div className="es-casa">
                        <span className="ph"><Foto src={c.foto || undefined} w={160} /></span>
                        <span>{c.id ? <Link href={`/admin/casas/${c.id}`}>{c.titulo}</Link> : c.titulo}<small>{c.id ? `${c.codigo}${c.publicada ? "" : " · oculta"}` : "Ya no existe"}</small></span>
                      </div>
                    </td>
                    <td className="r">{numero(c.personas)}</td>
                    <td className="r">{numero(c.vistas)}</td>
                    <td className="r">{duracion(c.segundos)}</td>
                    <td className="r">{numero(c.contactos)}</td>
                    <td className="r">{numero(c.compartidas)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="es-r es-s">
        <Barras titulo="Desde qué entran" nota="Personas" total={personas} filas={e.equipos.map((f) => ({ nombre: nombreDe(f.nombre), valor: f.personas, detalle: dePersonas(f.personas) }))} />
        <Barras titulo="Sistema" nota="Personas" filas={e.sistemas.map((f) => ({ nombre: f.nombre, valor: f.personas }))} />
        <Barras titulo="De dónde llegan" nota="Personas" filas={e.origenes.map((f) => ({ nombre: nombreDe(f.nombre), valor: f.personas }))} />
        <Barras titulo="Opciones del menú" nota="Clics" filas={menu.map((f) => ({ nombre: nombreDe(f.nombre), valor: f.veces, detalle: dePersonas(f.personas) }))} />
        <Barras titulo="Botones" nota="Clics" filas={botones.map((f) => ({ nombre: nombreDe(f.nombre), valor: f.veces, detalle: dePersonas(f.personas) }))} />
        <Barras titulo="Qué ven de la portada" nota="Personas" total={e.portada.personas}
          filas={e.portada.secciones.map((f) => ({ nombre: nombreDe(f.nombre), valor: f.personas, detalle: dePersonas(f.personas) }))} />
        <Barras titulo="Páginas" nota="Vistas" filas={[...e.paginas].sort((a, b) => b.veces - a.veces).map((f) => ({ nombre: nombreDe(f.nombre), valor: f.veces, detalle: dePersonas(f.personas) }))} />
        <Barras titulo="Ciudades" nota="Personas" filas={e.ciudades.map((c) => ({ nombre: lugarDe(c), valor: c.personas }))} />
      </div>
    </>
  );
}
