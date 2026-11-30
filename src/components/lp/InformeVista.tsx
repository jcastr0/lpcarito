"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BloquePregunta, Informe } from "@/lib/lp/informe";

// Escala divergente validada (dataviz validator): desacuerdo = dorado, neutro = gris, acuerdo = verde azulado
const ESCALA = ["#A0652B", "#DDAF7C", "#E4E0DD", "#8FB5B2", "#365F5C"];
const TEXTO_SOBRE = ["#FFFFFF", "#252030", "#252030", "#252030", "#FFFFFF"];

const fechaLarga = (s: string | null) =>
  s ? new Date(s).toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "long", year: "numeric" }) : "—";
const diaCorto = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "short" });

type Props = { informe: Informe; tituloEncuesta: string; volver?: { href: string; texto: string } };

export default function InformeVista({ informe, tituloEncuesta, volver }: Props) {
  const [presentando, setPresentando] = useState(false);
  const [actual, setActual] = useState(0);
  const contenedor = useRef<HTMLDivElement>(null);
  const totalDiapositivas = informe.diapositivas.length + 3;

  const irA = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(totalDiapositivas - 1, i));
      contenedor.current?.querySelectorAll<HTMLElement>("[data-slide]")[n]?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [totalDiapositivas],
  );

  const salir = () => {
    setPresentando(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };

  // Saber qué diapositiva está en pantalla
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

  const veredicto = {
    validada: { titulo: "La propuesta queda validada", nota: "Se cumplen todos los criterios definidos.", color: "bg-[#365F5C]" },
    ajustar: { titulo: "La propuesta necesita ajustes", nota: "Algunos criterios no se cumplen todavía.", color: "bg-[#A0652B]" },
    pendiente: { titulo: "Validación en curso", nota: "Aún faltan datos para evaluar todos los criterios.", color: "bg-carbon-light" },
  }[informe.veredicto];

  const maxDia = Math.max(1, ...informe.porDia.map((d) => d.n));

  return (
    <div className="informe min-h-dvh bg-beige">
      {/* Barra de herramientas */}
      {!presentando && (
        <div className="no-print sticky top-0 z-30 border-b border-beige-dark bg-beige/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
            {volver ? (
              <Link href={volver.href} className="text-sm text-sage-dark hover:underline">
                ← {volver.texto}
              </Link>
            ) : (
              <span className="text-sm font-medium text-sage-dark">{informe.marca}</span>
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

      <div
        ref={contenedor}
        className={presentando ? "fixed inset-0 z-40 snap-y snap-mandatory overflow-y-auto bg-beige" : ""}
      >
        {/* 0. Portada */}
        <Slide i={0} oscuro presentando={presentando}>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-gold-light">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {informe.marca}
              </p>
              <h1 className="mt-6 font-heading text-4xl leading-[1.1] text-white sm:text-5xl lg:text-6xl">Resultados de la validación</h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-beige-dark/85">{tituloEncuesta}</p>
              <p className="mt-6 text-sm text-beige-dark/70">
                {fechaLarga(informe.desde)} — {fechaLarga(informe.hasta)}
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 lg:p-8">
              <p className="text-sm text-beige-dark/70">Personas que respondieron</p>
              <p className="mt-1 font-poppins text-7xl font-semibold text-white lg:text-8xl">{informe.total}</p>
              {informe.porDia.length > 1 && (
                <div className="mt-6">
                  <p className="text-xs text-beige-dark/60">Respuestas por día</p>
                  <div className="mt-2 flex h-24 items-end gap-[2px]" role="img" aria-label="Respuestas por día">
                    {informe.porDia.map((d) => (
                      <div key={d.dia} className="group relative flex h-full flex-1 items-end" title={`${diaCorto(d.dia)}: ${d.n}`}>
                        <div className="w-full rounded-t-[4px] bg-gold-light" style={{ height: `${(d.n / maxDia) * 100}%`, minHeight: d.n ? 3 : 0 }} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-1 flex justify-between text-[11px] text-beige-dark/60">
                    <span>{diaCorto(informe.porDia[0].dia)}</span>
                    <span>{diaCorto(informe.porDia.at(-1)!.dia)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Slide>

        {/* 1. Veredicto */}
        <Slide i={1} titulo="¿La propuesta quedó validada?" marca={informe.marca} total={totalDiapositivas} presentando={presentando}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
            <div className={`${veredicto.color} flex flex-col justify-center rounded-3xl p-7 text-white lg:p-10`}>
              <p className="text-sm uppercase tracking-[0.2em] text-white/70">Veredicto</p>
              <p className="mt-3 font-heading text-3xl leading-tight lg:text-5xl">{veredicto.titulo}</p>
              <p className="mt-4 text-white/85">{veredicto.nota}</p>
            </div>
            <ul className="space-y-3">
              {informe.criterios.map((c) => (
                <li key={c.texto} className="flex items-center gap-4 rounded-2xl border border-beige-dark bg-white p-4 lg:p-5">
                  <span
                    className={`flex h-10 w-10 flex-none items-center justify-center rounded-full text-lg font-bold text-white ${
                      c.ok === null ? "bg-carbon-light/40" : c.ok ? "bg-[#365F5C]" : "bg-[#A0652B]"
                    }`}
                    aria-label={c.ok === null ? "Sin datos" : c.ok ? "Cumple" : "No cumple"}
                  >
                    {c.ok === null ? "·" : c.ok ? "✓" : "!"}
                  </span>
                  <span className="flex-1 text-carbon lg:text-lg">{c.texto}</span>
                  <span className="shrink-0 text-right text-sm font-medium text-carbon-light">{c.valor}</span>
                </li>
              ))}
              {!informe.criterios.length && <li className="text-carbon-light">Esta encuesta no tiene criterios definidos.</li>}
            </ul>
          </div>
        </Slide>

        {/* Secciones de la encuesta */}
        {informe.diapositivas.map((d, k) => (
          <Slide key={d.id} i={k + 2} titulo={d.titulo} marca={informe.marca} total={totalDiapositivas} presentando={presentando}>
            {d.propuesta && (
              <div className="mb-6 rounded-2xl bg-carbon p-5 text-beige-light lg:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">Propuesta evaluada</p>
                <p className="mt-2 text-sm leading-relaxed text-beige-dark/90 lg:text-base">{d.propuesta.texto}</p>
                {d.propuesta.promesa && <p className="mt-3 border-l-2 border-gold pl-3 font-heading text-lg italic text-white">{d.propuesta.promesa}</p>}
              </div>
            )}
            <div className={`grid gap-5 ${d.bloques.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {d.bloques.map((b) => (
                <Bloque key={b.codigo} b={b} ancho={d.bloques.length === 1} />
              ))}
            </div>
          </Slide>
        ))}

        {/* Cierre */}
        <Slide i={totalDiapositivas - 1} oscuro presentando={presentando}>
          <div className="mx-auto max-w-3xl text-center">
            {informe.promesa && <p className="font-heading text-4xl italic leading-tight text-white lg:text-6xl">“{informe.promesa}”</p>}
            <p className="mt-8 text-xs uppercase tracking-[0.25em] text-gold-light">{informe.marca}</p>
            <p className="mx-auto mt-10 max-w-xl text-sm leading-relaxed text-beige-dark/70">
              Metodología: encuesta en línea, anónima y con datos de contacto opcionales. {informe.total} respuestas entre {fechaLarga(informe.desde)} y{" "}
              {fechaLarga(informe.hasta)}. Los porcentajes se calculan sobre quienes respondieron cada pregunta.
            </p>
          </div>
        </Slide>
      </div>

      {presentando && (
        <div className="no-print fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-carbon/85 px-2 py-1.5 text-sm text-white shadow-xl backdrop-blur">
          <button onClick={() => irA(actual - 1)} className="h-9 w-9 rounded-full hover:bg-white/10" aria-label="Anterior">
            ‹
          </button>
          <span className="min-w-12 text-center tabular-nums">
            {actual + 1}/{totalDiapositivas}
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

function Slide({
  i,
  titulo,
  marca,
  total,
  oscuro,
  presentando,
  children,
}: {
  i: number;
  titulo?: string;
  marca?: string;
  total?: number;
  oscuro?: boolean;
  presentando: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      data-slide={i}
      className={`slide relative flex flex-col justify-center overflow-hidden px-5 py-12 sm:px-8 lg:px-14 ${
        presentando ? "min-h-dvh snap-start" : "min-h-[85dvh] border-b border-beige-dark"
      } ${oscuro ? "bg-carbon text-beige-light" : "bg-beige"}`}
    >
      {oscuro && (
        <>
          <div aria-hidden className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-sage/35 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
        </>
      )}
      <div className="relative mx-auto w-full max-w-6xl">
        {titulo && (
          <div className="mb-8 flex items-end justify-between gap-4 border-b border-beige-dark pb-4">
            <h2 className="font-heading text-3xl text-carbon lg:text-5xl">{titulo}</h2>
            <span className="shrink-0 text-xs text-carbon-light">
              {marca} · {i + 1}/{total}
            </span>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

function Bloque({ b, ancho }: { b: BloquePregunta; ancho: boolean }) {
  return (
    <article className="break-inside-avoid rounded-2xl border border-beige-dark bg-white p-5 lg:p-6">
      <p className="text-xs font-semibold text-sage">P{b.n}</p>
      <h3 className="mt-1 font-medium leading-snug text-carbon lg:text-lg">{b.enunciado}</h3>
      {b.tipo === "escala" && b.ayuda && <p className="mt-1 text-sm italic text-carbon-light">{b.ayuda}</p>}

      {b.tipo === "ranking" && (
        <>
          <p className="mt-1 text-xs text-carbon-light">
            {b.total} respuestas{b.multiple ? " · podían elegir varias" : ""}
          </p>
          <ul className="mt-4 space-y-3">
            {b.items.map((it) => (
              <li key={it.etiqueta}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-carbon">{it.etiqueta}</span>
                  <span className="shrink-0 text-carbon-light">
                    <span className="font-semibold text-carbon">{it.pct}%</span> · {it.n}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-beige">
                  <div className="h-full rounded-r-[4px] rounded-l-full bg-sage" style={{ width: `${it.pct}%` }} />
                </div>
              </li>
            ))}
          </ul>
          {b.otros.length > 0 && (
            <p className="mt-4 text-sm text-carbon-light">
              <span className="font-medium text-carbon">Otras respuestas:</span> {b.otros.join(" · ")}
            </p>
          )}
        </>
      )}

      {b.tipo === "escala" && (
        <>
          <div className="mt-4 flex items-end gap-6">
            <div>
              <p className="font-poppins text-4xl font-semibold text-carbon">{b.promedio !== null ? b.promedio.toFixed(1) : "—"}</p>
              <p className="text-xs text-carbon-light">promedio de 1 a 5</p>
            </div>
            <div>
              <p className="font-poppins text-4xl font-semibold text-[#365F5C]">{b.pctAlto !== null ? `${b.pctAlto}%` : "—"}</p>
              <p className="text-xs text-carbon-light">responde 4 o 5</p>
            </div>
          </div>
          <Divergente niveles={b.niveles} />
          <p className="mt-2 text-xs text-carbon-light">
            {b.total} respuestas{b.noAplica ? ` · ${b.noAplica} marcaron “No aplica”` : ""}
          </p>
        </>
      )}

      {b.tipo === "abierta" && (
        <div className={`mt-4 ${ancho ? "columns-1 gap-4 md:columns-2" : ""}`}>
          {b.textos.slice(0, ancho ? 12 : 6).map((t, j) => (
            <blockquote key={j} className="mb-3 break-inside-avoid rounded-xl border-l-2 border-gold bg-beige-light px-4 py-3 text-sm leading-relaxed text-carbon">
              “{t}”
            </blockquote>
          ))}
          {!b.textos.length && <p className="text-sm text-carbon-light">Sin respuestas aún.</p>}
          {b.textos.length > (ancho ? 12 : 6) && (
            <p className="text-xs text-carbon-light">y {b.textos.length - (ancho ? 12 : 6)} respuestas más (ver CSV).</p>
          )}
        </div>
      )}
    </article>
  );
}

/** Barra apilada divergente centrada en el neutro (desacuerdo a la izquierda, acuerdo a la derecha). */
function Divergente({ niveles }: { niveles: { etiqueta: string; n: number; pct: number }[] }) {
  if (niveles.length !== 5) return null;
  const [a, b, c, d, e] = niveles.map((x) => x.pct);
  const izquierda = 50 - (a + b + c / 2) / 2; // cada lado representa hasta 100%
  const neg = a + b;
  const pos = d + e;
  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-carbon-light" aria-hidden>
        {niveles.map((nv, i) => (
          <span key={nv.etiqueta} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: ESCALA[i] }} />
            {nv.etiqueta}
          </span>
        ))}
      </div>
      <div className="relative mt-3 h-9" style={{ containerType: "inline-size" }} role="img" aria-label={niveles.map((x) => `${x.etiqueta}: ${x.pct}%`).join(", ")}>
        <div className="absolute inset-y-[-4px] left-1/2 w-px bg-carbon/25" />
        <div className="absolute inset-y-0 flex gap-[2px]" style={{ left: `${izquierda}%` }}>
          {niveles.map((nv, i) =>
            nv.pct > 0 ? (
              <div
                key={nv.etiqueta}
                title={`${nv.etiqueta}: ${nv.pct}% (${nv.n})`}
                className="flex h-full items-center justify-center text-[11px] font-semibold first:rounded-l-[4px] last:rounded-r-[4px]"
                style={{ width: `calc(${nv.pct / 2}cqw)`, minWidth: 3, background: ESCALA[i], color: TEXTO_SOBRE[i] }}
              >
                {nv.pct >= 14 ? `${nv.pct}%` : ""}
              </div>
            ) : null,
          )}
        </div>
      </div>
      <div className="mt-2 flex justify-between text-xs">
        <span className="text-[#7A4C1F]">En desacuerdo {neg}%</span>
        <span className="text-carbon-light">Neutral {c}%</span>
        <span className="text-[#2B4D4A]">De acuerdo {pos}%</span>
      </div>
    </div>
  );
}
