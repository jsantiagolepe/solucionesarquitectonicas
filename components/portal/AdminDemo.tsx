"use client";

import { useEffect } from "react";
import html from "./admin-html";
import init from "./admin-demo";

/** Demo de /admin: mismo marcado y comportamiento que la versión estática. */
export default function AdminDemo() {
  useEffect(() => { init(); }, []);
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
