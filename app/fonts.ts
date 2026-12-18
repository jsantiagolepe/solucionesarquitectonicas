import localFont from "next/font/local";

// Fuentes servidas desde el propio sitio (sin pedirlas a Google): carga más rápida y sin saltos de texto.
export const sans = localFont({
  src: "./fonts/inter-tight.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
});

export const serif = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

export const mono = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
});

export const fontVars = `${sans.variable} ${serif.variable} ${mono.variable}`;
