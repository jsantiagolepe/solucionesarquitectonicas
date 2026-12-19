"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Resultado } from "@/lib/panel/tipos";

/** Corre una acción del servidor y muestra su resultado; refresca la pantalla si salió bien. */
export function useAccion() {
  const router = useRouter();
  const [pendiente, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function correr(fn: () => Promise<Resultado>, despues?: (r: Resultado) => void) {
    setMsg(null);
    start(async () => {
      const r = await fn();
      setMsg({ ok: r.ok, text: r.message });
      if (r.ok) router.refresh();
      despues?.(r);
    });
  }

  return { pendiente, msg, setMsg, correr };
}
