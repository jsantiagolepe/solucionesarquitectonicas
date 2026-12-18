"use client";

import { useEffect } from "react";
import html from "./login-html";
import init from "./login-demo";

/** Demo de /login: mismo marcado y comportamiento que la versión estática. */
export default function LoginDemo() {
  useEffect(() => { init(); }, []);
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
