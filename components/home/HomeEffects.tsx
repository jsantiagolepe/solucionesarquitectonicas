"use client";

import { useEffect } from "react";
import { PORTAL_ICONS } from "@/data/portal";
import { pad } from "@/lib/format";
import { cld } from "@/lib/cloudinary";

type Galeria = { title: string; tag: string; images: string[] };

/** Lee la galería de los data-* de una tarjeta (los pone el servidor con los datos del backend). */
const galeriaDe = (el: HTMLElement): Galeria | null => {
  try {
    const images = JSON.parse(el.dataset.images || "[]");
    if (!Array.isArray(images) || images.length === 0) return null;
    return { title: el.dataset.title || "", tag: el.dataset.tag || "", images: images.map(String) };
  } catch {
    return null;
  }
};

const TOASTS = [
  ["fotos", "6 fotos nuevas", "Semana 34 · Escalera y barandal"],
  ["check", "Etapa completada", "Obra gris · 100%"],
  ["pagos", "Pago registrado", "Estimación 4 · $415,000"],
  ["planos", "Plano actualizado", "Instalación eléctrica · rev. 03"],
  ["chat", "Mensaje del residente", "Mañana colamos el plafón de madera"],
  ["check", "Acabado aprobado", "Piso de mármol travertino"],
];

/**
 * Animaciones e interacción propias de la portada:
 * splash, slider del hero, manifiesto, carrusel horizontal de proyectos,
 * proceso con imagen fija, imagen flotante de servicios, galería y avisos del portal.
 * Todo el contenido ya viene en el HTML del servidor; aquí solo se le da movimiento.
 */
export default function HomeEffects() {
  useEffect(() => {
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll(s)) as T[];
    const ac = new AbortController();
    const opt = { signal: ac.signal } as AddEventListenerOptions;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };
    const body = document.body;
    const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

    /* ---------- slider del hero ---------- */
    const slides = $$(".slide");
    let cur = 0, heroTimer = 0, heroOn = false;
    const meta = () => {
      $("#sNum")!.textContent = pad(cur + 1);
      $("#sIdx")!.textContent = "Proyecto " + pad(cur + 1);
      $("#sName")!.textContent = slides[cur].dataset.name || "";
      const b = $("#sBar")!;
      b.classList.remove("run"); void b.offsetWidth; b.classList.add("run");
      clearTimeout(heroTimer);
      heroTimer = window.setTimeout(() => show(cur + 1), 6000);
    };
    const show = (i: number) => {
      i = (i + slides.length) % slides.length;
      slides.forEach((s) => s.classList.remove("prev"));
      slides[cur].classList.remove("active"); slides[cur].classList.add("prev");
      void slides[i].offsetWidth; slides[i].classList.add("active");
      cur = i; meta();
    };
    const startHero = () => { if (heroOn) return; heroOn = true; meta(); };
    $("#sNext")?.addEventListener("click", () => show(cur + 1), opt);
    $("#sPrev")?.addEventListener("click", () => show(cur - 1), opt);

    /* ---------- splash ---------- */
    const sp = $("#splash");
    let seen = false;
    try { seen = !!sessionStorage.getItem("ap-splash"); } catch {}
    if (sp && seen) sp.classList.add("out", "skip");
    if (sp && !sp.classList.contains("skip")) {
      const cnt = $(".sp-count")!; const t0 = performance.now();
      const tick = (t: number) => {
        const n = Math.min(100, Math.round(((t - t0) / 2600) * 100));
        cnt.textContent = String(n).padStart(3, "0");
        if (n < 100 && !ac.signal.aborted) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      const done = () => {
        if (sp.classList.contains("out")) return;
        sp.classList.add("out");
        try { sessionStorage.setItem("ap-splash", "1"); } catch {}
        later(() => { body.classList.add("loaded"); startHero(); }, 350);
      };
      if (document.readyState === "complete") later(done, 2600);
      else addEventListener("load", () => later(done, 2400), opt);
      later(done, 4800);
      sp.addEventListener("click", done, opt);
    } else {
      body.classList.add("loaded");
      startHero();
    }

    /* ---------- geometría con el mouse ---------- */
    const geo = $("#geo");
    if (fine && geo) addEventListener("mousemove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      geo.style.transform = `translate(${x * -24}px,${y * -18}px)`;
    }, opt);

    /* ---------- carrusel horizontal de proyectos ---------- */
    const hs = $("#hs"), track = $("#track");
    let hsDist = 0;
    const hsTop = () => (hs ? hs.getBoundingClientRect().top + scrollY : 0);
    const sizeHS = () => {
      if (!hs || !track) return;
      if (innerWidth <= 820) { hs.style.height = ""; return; }
      hsDist = Math.max(0, track.scrollWidth - innerWidth);
      hs.style.height = innerHeight + hsDist + "px";
    };
    addEventListener("resize", sizeHS, opt);
    addEventListener("load", sizeHS, opt);
    sizeHS(); later(sizeHS, 600);
    $$("#filters .chip").forEach((b) => b.addEventListener("click", () => {
      $$("#filters .chip").forEach((x) => x.classList.remove("on")); b.classList.add("on");
      const f = b.dataset.f;
      $$(".card").forEach((c) => c.classList.toggle("hidden", f !== "all" && c.dataset.cat !== f));
      sizeHS();
      if (innerWidth > 820) { window.scrollTo({ top: hsTop(), behavior: "instant" as ScrollBehavior }); $("#top")?.classList.add("hide"); }
      else track?.scrollTo({ left: 0, behavior: "smooth" });
    }, opt));

    /* ---------- servicios: imagen que sigue al cursor ---------- */
    const svcImg = $("#svcImg");
    let mx = 0, my = 0, ix = 0, iy = 0;
    if (svcImg && fine) {
      $$(".svc").forEach((s) => {
        const im = new Image(); im.src = s.dataset.img || ""; im.alt = ""; svcImg.appendChild(im);
        s.addEventListener("mouseenter", () => {
          svcImg.classList.add("on");
          svcImg.querySelectorAll("img").forEach((i) => i.classList.remove("on"));
          im.classList.add("on");
        }, opt);
        s.addEventListener("mouseleave", () => svcImg.classList.remove("on"), opt);
      });
      addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; }, opt);
    }

    /* ---------- ciclo de animación ---------- */
    const words = $$("#mani .w");
    const slidesBox = $("#slides");
    let raf = 0;
    const loop = () => {
      const y = scrollY, vh = innerHeight;
      if (svcImg) { ix += (mx - ix) * 0.12; iy += (my - iy) * 0.12; svcImg.style.left = ix - 150 + "px"; svcImg.style.top = iy - 110 + "px"; }
      if (hs && track && innerWidth > 820) {
        const p = Math.min(1, Math.max(0, (y - hsTop()) / (hsDist || 1)));
        track.style.transform = `translate3d(${-p * hsDist}px,0,0)`;
        const bar = $("#hsBar"); if (bar) bar.style.transform = `scaleX(${p})`;
        const vis = $$(".card:not(.hidden)").length;
        const num = $("#hsNum"); if (num) num.textContent = pad(Math.min(vis, Math.floor(p * vis) + 1));
      }
      if (slidesBox && y < vh) slidesBox.style.transform = `translateY(${y * 0.35}px)`;
      words.forEach((w) => w.classList.toggle("on", w.getBoundingClientRect().top < vh * 0.78));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    /* ---------- proceso: imagen fija que cambia ---------- */
    const figs = $$("#procMedia figure");
    const io2 = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = +((e.target as HTMLElement).dataset.i || 0);
      $$(".proc-step").forEach((s) => s.classList.toggle("on", +(s.dataset.i || 0) <= i));
      figs.forEach((f, k) => { f.classList.toggle("on", k <= i); f.style.zIndex = String(k); });
    }), { rootMargin: "-45% 0px -45% 0px" });
    $$(".proc-step").forEach((s) => io2.observe(s));

    /* ---------- galería (lightbox) ---------- */
    const lb = $("#lb");
    let lbSet: Galeria | null = null, lbI = 0;
    const lbGo = (i: number, instant = false) => {
      if (!lbSet) return;
      const n = lbSet.images.length; lbI = (i + n) % n;
      const img = $<HTMLImageElement>("#lbImg")!;
      const set = () => { img.src = cld(lbSet!.images[lbI], 2000); img.alt = lbSet!.title; img.classList.remove("swap"); };
      if (instant) set(); else { img.classList.add("swap"); later(set, 250); }
      $("#lbCount")!.textContent = pad(lbI + 1) + " / " + pad(n);
      $$("#lbThumbs button").forEach((b, k) => b.classList.toggle("on", k === lbI));
    };
    const openLB = (p: Galeria, i = 0) => {
      lbSet = p;
      $("#lbTitle")!.textContent = p.title; $("#lbTag")!.textContent = p.tag;
      const th = $("#lbThumbs")!;
      th.innerHTML = "";
      p.images.forEach((s, k) => {
        const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Foto ${k + 1}`);
        const im = document.createElement("img"); im.src = cld(s, 240); im.alt = ""; b.appendChild(im);
        b.addEventListener("click", () => lbGo(k)); th.appendChild(b);
      });
      const multi = p.images.length > 1;
      $("#lbPrev")!.style.visibility = $("#lbNext")!.style.visibility = multi ? "" : "hidden";
      th.style.visibility = multi ? "" : "hidden";
      lbGo(i, true); lb?.classList.add("open"); body.classList.add("locked");
    };
    const closeLB = () => { lb?.classList.remove("open"); body.classList.remove("locked"); };
    $$(".card").forEach((c) => c.addEventListener("click", () => { const g = galeriaDe(c); if (g) openLB(g); }, opt));
    const builtEl = $("#built");
    const obraSet = builtEl ? galeriaDe(builtEl) : null;
    $$("#built figure").forEach((f) => f.addEventListener("click", () => obraSet && openLB(obraSet, +(f.dataset.i || 0)), opt));
    $("#lbClose")?.addEventListener("click", closeLB, opt);
    $("#lbPrev")?.addEventListener("click", () => lbGo(lbI - 1), opt);
    $("#lbNext")?.addEventListener("click", () => lbGo(lbI + 1), opt);
    lb?.addEventListener("click", (e) => { const t = e.target as HTMLElement; if (t === lb || t.id === "lbStage") closeLB(); }, opt);
    addEventListener("keydown", (e) => {
      if (!lb?.classList.contains("open")) return;
      if (e.key === "Escape") closeLB();
      if (e.key === "ArrowRight") lbGo(lbI + 1);
      if (e.key === "ArrowLeft") lbGo(lbI - 1);
    }, opt);
    let tx = 0;
    lb?.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { ...opt, passive: true });
    lb?.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) lbGo(lbI + (d < 0 ? 1 : -1)); }, opt);

    /* ---------- portal: avisos en vivo y pantallas que se desplazan ---------- */
    const box = $("#toasts");
    let k = 0, els: HTMLElement[] = [], toastTimer = 0;
    const push = () => {
      if (!box) return;
      const t = TOASTS[k % TOASTS.length]; k++;
      const d = document.createElement("div"); d.className = "tst";
      d.innerHTML = `<span class="ti"><svg viewBox="0 0 24 24">${PORTAL_ICONS[t[0]]}</svg></span><div><b></b><small></small></div>`;
      d.querySelector("b")!.textContent = t[1]; d.querySelector("small")!.textContent = t[2];
      box.appendChild(d); els.unshift(d);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        els.forEach((e, i) => { e.className = "tst " + (i < 3 ? "s" + i : "out"); });
        els.filter((_, i) => i >= 3).forEach((e) => later(() => e.remove(), 900));
        els = els.slice(0, 3);
      }));
    };
    const fit = () => $$<HTMLImageElement>("#stage .screen img, #stage .phone-scr img").forEach((img) => {
      const go = () => img.style.setProperty("--d", -(img.offsetHeight - img.parentElement!.clientHeight) + "px");
      if (img.complete) go(); else img.addEventListener("load", go, { once: true });
    });
    addEventListener("resize", fit, opt);
    const sec = $("#portal");
    const io3 = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        sec?.classList.add("in"); fit();
        if (!toastTimer) { push(); toastTimer = window.setInterval(push, 2600); }
      } else if (toastTimer) { clearInterval(toastTimer); toastTimer = 0; }
    }), { threshold: 0.2 });
    if (sec) io3.observe(sec);

    return () => {
      ac.abort();
      cancelAnimationFrame(raf);
      clearTimeout(heroTimer);
      clearInterval(toastTimer);
      timers.forEach(clearTimeout);
      io2.disconnect(); io3.disconnect();
      body.classList.remove("loaded", "locked");
    };
  }, []);

  return null;
}
