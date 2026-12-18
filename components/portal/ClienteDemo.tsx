"use client";

import { useEffect } from "react";
import html from "./cliente-html";
import init from "./cliente-demo";

/** Demo de /cliente: mismo marcado y comportamiento que la versión estática. */
export default function ClienteDemo() {
  useEffect(() => { init(); }, []);
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
