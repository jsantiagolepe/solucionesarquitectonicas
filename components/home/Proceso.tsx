/* eslint-disable @next/next/no-img-element */
const PASOS = [
  { n: "01", t: "Concepto y planos", p: "Escuchamos cómo vives y lo traducimos en una distribución funcional: cada eje, cada muro y cada vano tienen una razón.", li: ["Levantamiento", "Anteproyecto", "Planos arquitectónicos"], img: "/img/plano-planta-baja.webp", cap: "Planta baja · Esc. 1:100", alt: "Planta baja arquitectónica", plan: true },
  { n: "02", t: "Visualización 3D", p: "Antes de poner un solo block, recorres tu casa en renders fotorrealistas: materiales, luz de atardecer y paisaje.", li: ["Renders de fachada", "Ajustes de diseño"], img: "/img/casa-cochera.webp", cap: "Visualización 3D", alt: "Render de fachada" },
  { n: "03", t: "Interiores", p: "Escaleras flotadas, plafones con iluminación indirecta y acabados en madera que dan continuidad de adentro hacia afuera.", li: ["Cocina y comedor", "Iluminación", "Acabados"], img: "/img/interior-cocina.webp", cap: "Interiorismo", alt: "Interior de cocina y comedor" },
  { n: "04", t: "Construcción", p: "Llevamos el proyecto a la realidad con supervisión de obra para que lo construido sea fiel a lo diseñado.", li: ["Proyecto ejecutivo", "Supervisión", "Entrega"], img: "/img/obra-3.webp", cap: "Obra terminada", alt: "Casa construida" },
  { n: "05", t: "Venta y escrituración", p: "Cuando la casa es nuestra, el camino sigue: te acompañamos con el crédito, el avalúo y la firma ante notario hasta entregarte las llaves y tus escrituras.", li: ["Infonavit · bancario · contado", "Avalúo", "Notaría", "Entrega de llaves"], img: "/img/verde-2.webp", cap: "Lista para escriturar", alt: "Casa terminada en venta" },
];

export function Proceso() {
  return (
    <section id="proceso">
      <div className="wrap">
        <div className="sec-label"><span className="mono">Del plano a la llave</span><span className="mono">( 04 )</span></div>
        <h2 className="big rv" style={{ maxWidth: "14ch", marginBottom: "clamp(3rem,7vw,6rem)" }}>
          Un proceso <span className="serif">claro,</span> del primer trazo a la llave.
        </h2>
        <div className="process">
          <div className="proc-media" id="procMedia">
            {PASOS.map((s, i) => (
              <figure key={s.n} className={`${s.plan ? "plan " : ""}${i === 0 ? "on" : ""}`.trim() || undefined}>
                <img src={s.img} alt={s.alt} loading="lazy" />
                <figcaption className="mono">{s.cap}</figcaption>
              </figure>
            ))}
          </div>
          <div className="proc-steps">
            {PASOS.map((s, i) => (
              <div key={s.n} className={`proc-step${i === 0 ? " on" : ""}`} data-i={i}>
                <span className="n">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.p}</p>
                <ul>{s.li.map((l) => <li key={l}>{l}</li>)}</ul>
                <div className={`m${s.plan ? " plan" : ""}`} style={{ display: "none" }}>
                  <img src={s.img} alt="" loading="lazy" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ObraConstruida() {
  const fotos = [
    ["/img/obra-1.webp", "Residencia construida, vista en esquina", "Residencia · Vista esquina"],
    ["/img/obra-2.webp", "Residencia construida, fachada principal", "Fachada principal"],
    ["/img/obra-3.webp", "Residencia construida, detalle de volado", "Detalle de volado"],
  ];
  return (
    <section className="dark" id="obra">
      <div className="wrap">
        <div className="sec-label"><span className="mono">Obra construida</span><span className="mono">( 05 )</span></div>
        <div className="built-head">
          <h2 className="big rv">Lo que se diseña, <span className="serif">se construye.</span></h2>
          <p className="rv d1">Volados, muros de piedra y celosías: los mismos gestos de nuestros renders, ya habitados.</p>
        </div>
        <div className="built" id="built" data-title="Residencia en obra" data-tag="Obra construida"
          data-images={JSON.stringify(fotos.map(([src]) => src))}>
          {fotos.map(([src, alt, cap], i) => (
            <figure key={src} data-lb="obra" data-i={i}>
              <img src={src} alt={alt} loading="lazy" />
              <figcaption className="mono">{cap}</figcaption>
            </figure>
          ))}
        </div>
        <div className="quote rv">
          <svg viewBox="260 430 750 490" aria-hidden="true"><path className="logo-path" d="M343 475H430C500 475 515 525 515 610V745C515 840 470 873 400 873C330 873 301 820 301 745C301 670 330 635 405 635H860C930 635 959 600 959 561C959 522 930 487 860 487H626V768" /></svg>
          <blockquote>La buena arquitectura <span className="serif">no grita;</span> se queda contigo.</blockquote>
        </div>
      </div>
    </section>
  );
}
