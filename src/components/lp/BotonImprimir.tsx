"use client";

export default function BotonImprimir({ texto = "Descargar PDF" }: { texto?: string }) {
  return (
    <button type="button" onClick={() => window.print()}>
      {texto}
    </button>
  );
}
