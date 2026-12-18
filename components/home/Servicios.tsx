const SERVICIOS = [
  ["/img/casa-un-nivel.webp", "Diseño arquitectónico", "Casas habitación, residencias y remodelaciones con identidad propia."],
  ["/img/plano-planta-baja.webp", "Proyecto ejecutivo", "Planos completos para tramitar licencia y construir sin sorpresas."],
  ["/img/casa-jardin.webp", "Renders 3D", "Imágenes fotorrealistas para decidir, vender o preventa."],
  ["/img/piedra-2.webp", "Interiorismo", "Cocinas, iluminación, escaleras y acabados."],
  ["/img/obra-2.webp", "Construcción", "Ejecución y supervisión de obra con calidad de detalle."],
  ["/img/verde-2.webp", "Venta de casas", "Casas propias terminadas o en preventa, con asesoría de crédito y escrituración."],
];

export function Servicios() {
  return (
    <section id="servicios">
      <div className="wrap">
        <div className="sec-label"><span className="mono">Servicios</span><span className="mono">( 07 )</span></div>
        <div className="services" id="services">
          {SERVICIOS.map(([img, t, d], i) => (
            <div key={t} className="svc" data-img={img}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="svc-img" id="svcImg" aria-hidden="true" />
    </section>
  );
}
