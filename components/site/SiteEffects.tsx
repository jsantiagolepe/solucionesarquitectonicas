"use client";

import { useEffect } from "react";

/**
 * Efectos comunes a todas las páginas del sitio:
 * cursor, menú que se oculta al bajar, apariciones al hacer scroll,
 * botón para subir, retícula clara/oscura y menú móvil.
 */
export default function SiteEffects() {
  useEffect(() => {
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s as string) as T | null;
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s as string)) as T[];
    const ac = new AbortController();
    const opt = { signal: ac.signal } as AddEventListenerOptions;
    const body = document.body;
    const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

    /* ---------- cursor ---------- */
    const c1 = $(".cur"), c2 = $(".cur-ring");
    let mx = -100, my = -100, rx = -100, ry = -100;
    if (fine && c1 && c2) {
      addEventListener("mousemove", (e) => {
        body.classList.add("moved");
        mx = e.clientX; my = e.clientY;
        c1.style.transform = `translate(${mx}px,${my}px)`;
      }, opt);
      document.addEventListener("mouseover", (e) => {
        const el = e.target as Element;
        const big = el?.closest?.(".card,.built figure,.browser,.lst,.path,.f-main");
        c2.classList.toggle("big", !!big && !el.closest(".mb-linea"));
      }, opt);
    }

    /* ---------- menú móvil ---------- */
    const menuBtn = $(".menu-btn");
    menuBtn?.addEventListener("click", () => body.classList.toggle("menu-open"), opt);
    $$(".mobile-menu a").forEach((a) => a.addEventListener("click", () => body.classList.remove("menu-open"), opt));

    /* ---------- botón para subir ---------- */
    const totop = $("#totop");
    totop?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }), opt);

    /* ---------- apariciones ---------- */
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.15 }
    );
    $$(".rv,.built figure,#footLogo").forEach((el) => io.observe(el));

    /* ---------- ciclo de animación ---------- */
    const header = $("#top");
    const ring = $<SVGCircleElement>("#totopC");
    let lastY = scrollY, raf = 0;
    const loop = () => {
      const y = scrollY, vh = innerHeight;
      if (c2) { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; c2.style.transform = `translate(${rx}px,${ry}px)`; }
      if (header && Math.abs(y - lastY) > 4) {
        header.classList.toggle("hide", y > lastY && y > 300 && !body.classList.contains("menu-open"));
        lastY = y;
      }
      if (totop && ring) {
        const max = document.documentElement.scrollHeight - vh;
        ring.style.strokeDashoffset = String(1 - y / Math.max(1, max));
        const hs = $("#hs")?.getBoundingClientRect();
        const pinned = hs ? hs.top <= 1 && hs.bottom >= vh - 1 : false;
        const fr = $("footer")?.getBoundingClientRect();
        totop.classList.toggle("show", y > vh * 0.8 && !pinned && (!fr || fr.top > vh * 0.85));
      }
      const darkNow = $$(".dark,.hero,footer").some((s) => {
        const r = s.getBoundingClientRect();
        return r.top < vh * 0.5 && r.bottom > vh * 0.5;
      });
      body.classList.toggle("dark-zone", darkNow);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      ac.abort();
      io.disconnect();
      cancelAnimationFrame(raf);
      body.classList.remove("menu-open", "dark-zone", "moved", "locked");
    };
  }, []);

  return null;
}
