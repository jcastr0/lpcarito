"use client";

import Link from "next/link";
import { Children, useCallback, useEffect, useRef, useState } from "react";

/** Contenedor de diapositivas: lectura normal, modo presentación (pantalla completa + flechas) y PDF (imprimir). */
export default function Presentacion({
  marca,
  volver,
  children,
}: {
  marca: string;
  volver?: { href: string; texto: string };
  children: React.ReactNode;
}) {
  const [presentando, setPresentando] = useState(false);
  const [actual, setActual] = useState(0);
  const contenedor = useRef<HTMLDivElement>(null);
  const total = Children.count(children);

  const irA = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(total - 1, i));
      contenedor.current?.querySelectorAll<HTMLElement>("[data-slide]")[n]?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [total],
  );

  const salir = () => {
    setPresentando(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };

  useEffect(() => {
    const els = contenedor.current?.querySelectorAll<HTMLElement>("[data-slide]");
    if (!els) return;
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setActual(Number((e.target as HTMLElement).dataset.slide));
      },
      { root: presentando ? contenedor.current : null, threshold: 0.55 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [presentando]);

  useEffect(() => {
    if (!presentando) return;
    const tecla = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        irA(actual + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        irA(actual - 1);
      } else if (e.key === "Escape") salir();
    };
    const finFs = () => {
      if (!document.fullscreenElement) setPresentando(false);
    };
    window.addEventListener("keydown", tecla);
    document.addEventListener("fullscreenchange", finFs);
    return () => {
      window.removeEventListener("keydown", tecla);
      document.removeEventListener("fullscreenchange", finFs);
    };
  }, [presentando, actual, irA]);

  const presentar = async () => {
    setPresentando(true);
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {}
    requestAnimationFrame(() => irA(0));
  };

  return (
    <div className="informe min-h-dvh bg-beige" data-presentando={presentando || undefined}>
      {!presentando && (
        <div className="no-print sticky top-0 z-30 border-b border-beige-dark bg-beige/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
            {volver ? (
              <Link href={volver.href} className="text-sm text-sage-dark hover:underline">
                ← {volver.texto}
              </Link>
            ) : (
              <span className="text-sm font-medium text-sage-dark">{marca}</span>
            )}
            <div className="flex gap-2">
              <button onClick={() => window.print()} className="btn-secundario !min-h-10 text-sm">
                Descargar PDF
              </button>
              <button onClick={presentar} className="btn-primario !min-h-10 text-sm">
                ▶ Presentar
              </button>
            </div>
          </div>
        </div>
      )}

      <div ref={contenedor} className={presentando ? "fixed inset-0 z-40 snap-y snap-mandatory overflow-y-auto bg-beige" : ""}>
        {children}
      </div>

      {presentando && (
        <div className="no-print fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-carbon/85 px-2 py-1.5 text-sm text-white shadow-xl backdrop-blur">
          <button onClick={() => irA(actual - 1)} className="h-9 w-9 rounded-full hover:bg-white/10" aria-label="Anterior">
            ‹
          </button>
          <span className="min-w-12 text-center tabular-nums">
            {actual + 1}/{total}
          </span>
          <button onClick={() => irA(actual + 1)} className="h-9 w-9 rounded-full hover:bg-white/10" aria-label="Siguiente">
            ›
          </button>
          <button onClick={salir} className="ml-1 rounded-full px-3 py-1.5 hover:bg-white/10">
            Salir
          </button>
        </div>
      )}
    </div>
  );
}

/** Una diapositiva. En modo presentación ocupa la pantalla y hace snap. */
export function Diapositiva({
  i,
  titulo,
  marca,
  total,
  oscuro,
  children,
}: {
  i: number;
  titulo?: string;
  marca?: string;
  total?: number;
  oscuro?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      data-slide={i}
      className={`slide relative flex min-h-[85dvh] snap-start flex-col justify-center overflow-hidden border-b border-beige-dark px-5 py-12 sm:px-8 lg:px-14 [[data-presentando]_&]:min-h-dvh [[data-presentando]_&]:border-0 ${
        oscuro ? "bg-carbon text-beige-light" : "bg-beige"
      }`}
    >
      {oscuro && (
        <>
          <div aria-hidden className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-sage/35 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
        </>
      )}
      <div className="relative mx-auto w-full max-w-6xl">
        {titulo && (
          <div className={`mb-8 flex items-end justify-between gap-4 border-b pb-4 ${oscuro ? "border-white/15" : "border-beige-dark"}`}>
            <h2 className={`font-heading text-3xl lg:text-5xl ${oscuro ? "text-white" : "text-carbon"}`}>{titulo}</h2>
            <span className={`shrink-0 text-xs ${oscuro ? "text-beige-dark/70" : "text-carbon-light"}`}>
              {marca} · {i + 1}/{total}
            </span>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
