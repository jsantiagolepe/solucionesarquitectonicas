"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { LayerGroup, Map as Mapa } from "leaflet";
import type { PuntoGeo } from "@/lib/panel/tipos";

const COLIMA: [number, number] = [19.2433, -103.725];
const TRAZO = { color: "#131313", weight: 2, fillColor: "#A9744F", fillOpacity: 0.25, interactive: false };

/** Mapa de OpenStreetMap (Leaflet, gratis y sin llave): un clic pone el centro. `puntos`: otros lugares por ver. */
const SIN: PuntoGeo[] = [];

export default function MapaColonia({ centro, radio, contorno = SIN, puntos = SIN, etiqueta = "Mapa: toca para poner el centro del fraccionamiento", onClick }: {
  centro: PuntoGeo | null; radio: number; contorno?: PuntoGeo[]; puntos?: PuntoGeo[]; etiqueta?: string; onClick?: (p: PuntoGeo) => void;
}) {
  const div = useRef<HTMLDivElement>(null);
  const mapa = useRef<Mapa | null>(null);
  const capa = useRef<LayerGroup | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  const clic = useRef(onClick);
  clic.current = onClick;
  const datos = useRef({ centro, radio, contorno, puntos });
  datos.current = { centro, radio, contorno, puntos };

  function dibujar(encuadrar: boolean) {
    const L = leaflet.current, m = mapa.current, g = capa.current;
    if (!L || !m || !g) return;
    const { centro: c, radio: r, contorno: k, puntos: ps } = datos.current;
    g.clearLayers();
    if (k.length >= 3) L.polygon(k.map((p) => [p.lat, p.lng] as [number, number]), TRAZO).addTo(g);
    else if (c) L.circle([c.lat, c.lng], { ...TRAZO, radius: r }).addTo(g);
    if (c) L.circleMarker([c.lat, c.lng], { radius: 7, color: "#fff", weight: 2, fillColor: "#131313", fillOpacity: 1, interactive: false }).addTo(g);
    for (const p of ps) L.circleMarker([p.lat, p.lng], { radius: 8, color: "#fff", weight: 2, fillColor: "#A33B2E", fillOpacity: 1, interactive: false }).addTo(g);
    let caja = k.length >= 3 ? L.latLngBounds(k.map((p) => [p.lat, p.lng] as [number, number])) : c ? L.latLng(c.lat, c.lng).toBounds(r * 2) : null;
    for (const p of ps) caja = caja ? caja.extend([p.lat, p.lng]) : L.latLng(p.lat, p.lng).toBounds(r * 2);
    // Al tocar el mapa no debe brincar: solo se mueve si lo dibujado queda fuera.
    if (caja && (encuadrar || !m.getBounds().contains(caja))) m.fitBounds(caja, { padding: [30, 30], maxZoom: 17 });
  }

  useEffect(() => {
    let vivo = true;
    let obs: ResizeObserver | undefined;
    // Leaflet usa window: se carga solo en el navegador.
    import("leaflet").then((mod) => {
      if (!vivo || !div.current) return;
      const L = (mod as unknown as { default?: typeof mod }).default ?? mod;
      leaflet.current = L;
      const m = L.map(div.current).setView(COLIMA, 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      }).addTo(m);
      m.on("click", (e) => clic.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }));
      capa.current = L.layerGroup().addTo(m);
      mapa.current = m;
      obs = new ResizeObserver(() => m.invalidateSize());
      obs.observe(div.current);
      dibujar(true);
    });
    return () => { vivo = false; obs?.disconnect(); mapa.current?.remove(); mapa.current = null; };
  }, []);

  const firma = JSON.stringify([centro, radio, contorno, puntos]);
  useEffect(() => dibujar(false), [firma]);

  return <div ref={div} className="mapa-col" role="application" aria-label={etiqueta} />;
}
