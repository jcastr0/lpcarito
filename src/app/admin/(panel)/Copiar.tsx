"use client";

import { useState } from "react";

export default function Copiar({ texto, etiqueta, className = "" }: { texto: string; etiqueta: string; className?: string }) {
  const [ok, setOk] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const t = document.createElement("textarea");
      t.value = texto;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setOk(true);
    setTimeout(() => setOk(false), 1800);
  };
  return (
    <button type="button" onClick={copiar} className={className}>
      {ok ? "¡Copiado!" : etiqueta}
    </button>
  );
}
