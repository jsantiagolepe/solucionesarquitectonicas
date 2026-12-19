import Link from "next/link";
import { Foto, PageHead } from "@/components/panel/ui";
import { money } from "@/lib/panel/metricas";
import { panelLista } from "@/lib/panel/session";
import { ESTADO_CASA, type Casa, type Cliente, type Modelo, type Obra, type Proyecto } from "@/lib/panel/tipos";

export const metadata = { title: "Buscar" };

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const t = norm(q);
  const [casas, obras, modelos, proyectos, clientes] = await Promise.all([
    panelLista<Casa>("/todas"), panelLista<Obra>("/obras"), panelLista<Modelo>("/modelos"), panelLista<Proyecto>("/proyectos/todos"), panelLista<Cliente>("/clientes"),
  ]);
  const hay = (...campos: (string | undefined)[]) => t.length > 0 && norm(campos.filter(Boolean).join(" ")).includes(t);
  const r = [
    ...casas.datos.filter((c) => hay(c.title, c.code, c.zone, c.colony)).map((c) => ({ k: `c${c._id}`, href: `/admin/casas/${c._id}`, img: c.photos?.[0], t: c.title, s: `Casa en venta · ${c.code} · ${ESTADO_CASA[c.saleStatus]?.label}`, d: money(c.price) })),
    ...obras.datos.filter((o) => hay(o.title, o.client, o.contract, o.resident)).map((o) => ({ k: `o${o._id}`, href: "/admin/obras", img: o.photos?.[0], t: o.title, s: `Obra · ${o.client ?? ""} · ${o.stage}`, d: `${o.progress}%` })),
    ...modelos.datos.filter((m) => hay(m.title)).map((m) => ({ k: `m${m._id}`, href: "/admin/modelos", img: m.photos?.[0], t: m.title, s: "Modelo del catálogo", d: money(m.price) })),
    ...proyectos.datos.filter((p) => hay(p.title, p.tag)).map((p) => ({ k: `p${p._id}`, href: "/admin/portafolio", img: p.photos?.[0], t: p.title, s: `Proyecto de la página · ${p.category}`, d: "" })),
    ...clientes.datos.filter((c) => hay(c.name, c.contract, c.modelo, c.email, c.phone, c.username ?? "")).map((c) => ({ k: `cl${c._id}`, href: "/admin/clientes", img: undefined, t: c.name, s: `Cliente de obra · ${c.contract}`, d: c.status })),
  ];
  return (
    <section className="view">
      <PageHead kicker="Buscar" title={q ? `“${q}”` : "Buscar"} sub={q ? `${r.length} resultado${r.length === 1 ? "" : "s"}` : "Escribe arriba qué buscas."} />
      <div className="res-g">
        {r.map((x) => (
          <Link className="res-i" href={x.href} key={x.k}>
            <Foto src={x.img} w={160} />
            <span>{x.t}<small>{x.s}</small></span>
            <span className="mono" style={{ color: "var(--mute)" }}>{x.d}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
