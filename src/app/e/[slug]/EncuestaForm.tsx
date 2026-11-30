"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { ContenidoEncuesta, Pregunta, Respuestas } from "@/lib/lp/tipos";
import { claveOtro, errorPregunta, MAX_ABIERTA, MAX_OTRO, valorOtro } from "@/lib/lp/validar";
import { enviarRespuesta } from "./actions";

type Props = { slug: string; contenido: ContenidoEncuesta; preguntas: Pregunta[] };
type Vista = "intro" | "pasos" | "gracias";

const leer = (k: string) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
};
const guardar = (k: string, v: unknown) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export default function EncuestaForm({ slug, contenido, preguntas }: Props) {
  const clave = `lp-encuesta-${slug}`;
  const secciones = useMemo(
    () => contenido.secciones.filter((s) => preguntas.some((p) => p.seccion === s.id)),
    [contenido.secciones, preguntas],
  );
  const numero = useMemo(() => new Map(preguntas.map((p, i) => [p.codigo, i + 1])), [preguntas]);

  const [vista, setVista] = useState<Vista>("intro");
  const [paso, setPaso] = useState(0);
  const [r, setR] = useState<Respuestas>({});
  const [autoriza, setAutoriza] = useState(false);
  const [inicio, setInicio] = useState(0);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, startTransition] = useTransition();
  const trampa = useRef<HTMLInputElement>(null);
  const arriba = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (vista === "pasos") guardar(clave, { r, autoriza, paso, inicio });
  }, [vista, r, autoriza, paso, inicio, clave]);

  const subir = () => {
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  };

  const seccion = secciones[paso];
  const preguntasPaso = preguntas.filter((p) => p.seccion === seccion?.id);
  const ultimo = paso === secciones.length - 1;
  const progreso = vista === "gracias" ? 100 : Math.round(((paso + (vista === "pasos" ? 1 : 0)) / secciones.length) * 100);

  const set = (codigo: string, v: Respuestas[string]) => {
    setR((prev) => ({ ...prev, [codigo]: v }));
    setErrores((e) => {
      if (!e[codigo]) return e;
      const n = { ...e };
      delete n[codigo];
      return n;
    });
  };

  const validarPaso = () => {
    const errs: Record<string, string> = {};
    for (const p of preguntasPaso) {
      const e = errorPregunta(p, r, autoriza);
      if (e) errs[p.codigo] = e;
    }
    setErrores(errs);
    const primero = Object.keys(errs)[0];
    if (primero) {
      document.getElementById(`q-${primero}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  };

  const siguiente = () => {
    setErrorGeneral("");
    if (!validarPaso()) return;
    if (!ultimo) {
      setPaso((p) => p + 1);
      subir();
      return;
    }
    startTransition(async () => {
      const res = await enviarRespuesta({
        slug,
        respuestas: r,
        autoriza,
        inicio,
        trampa: trampa.current?.value ?? "",
      });
      if (res.ok) {
        guardar(clave, null);
        setVista("gracias");
        subir();
      } else {
        setErrorGeneral(res.error);
        if (res.codigo) {
          const idx = secciones.findIndex((s) => s.id === preguntas.find((p) => p.codigo === res.codigo)?.seccion);
          if (idx >= 0) setPaso(idx);
          setErrores({ [res.codigo]: res.error });
        }
      }
    });
  };

  const atras = () => {
    setErrores({});
    setErrorGeneral("");
    if (paso === 0) setVista("intro");
    else setPaso((p) => p - 1);
    subir();
  };

  const empezar = () => {
    // Restaurar avance guardado en este navegador (si lo hay).
    const s = leer(clave);
    if (s?.r) {
      setR(s.r);
      setAutoriza(!!s.autoriza);
      setPaso(Math.min(s.paso ?? 0, secciones.length - 1));
      setInicio(s.inicio ?? Date.now());
    } else if (!inicio) {
      setInicio(Date.now());
    }
    setVista("pasos");
    subir();
  };

  /* ---------- INTRO ---------- */
  if (vista === "intro") {
    return (
      <main className="min-h-dvh bg-beige">
        <div className="relative overflow-hidden bg-carbon text-beige-light">
          <div aria-hidden className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sage/40 blur-3xl" />
          <div aria-hidden className="absolute -bottom-28 -left-20 h-56 w-56 rounded-full bg-gold/25 blur-3xl" />
          <div className="relative mx-auto max-w-xl px-5 pt-10 pb-12 sm:pt-16 animate-fade-in-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-gold-light">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {contenido.marca}
            </p>
            <h1 className="mt-5 font-heading text-[1.85rem] leading-[1.15] sm:text-4xl">{contenido.titulo}</h1>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-beige-dark/90">{contenido.subtitulo}</p>
            {contenido.duracion && (
              <p className="mt-6 flex items-center gap-2 text-sm text-beige-dark/80">
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-gold-light" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" strokeLinecap="round" />
                </svg>
                {contenido.duracion}
              </p>
            )}
          </div>
        </div>

        <div className="mx-auto max-w-xl px-5 py-8 pb-36 space-y-4">
          {contenido.quienes && <Tarjeta titulo="Quiénes somos" texto={contenido.quienes} />}
          {contenido.busca && <Tarjeta titulo="Qué buscamos conocer" texto={contenido.busca} />}
          {contenido.promesa && (
            <p className="pt-2 text-center font-heading text-lg italic text-sage-dark">“{contenido.promesa}”</p>
          )}
        </div>

        <BarraInferior>
          <button onClick={empezar} className="btn-primario w-full">
            Responder encuesta
            <Flecha />
          </button>
        </BarraInferior>
      </main>
    );
  }

  /* ---------- GRACIAS ---------- */
  if (vista === "gracias") {
    return (
      <main className="min-h-dvh flex items-center justify-center bg-beige px-6">
        <div className="max-w-md text-center animate-scale-in">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-white shadow-lg shadow-sage/30">
            <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="mt-6 font-heading text-3xl text-carbon">¡Gracias!</h1>
          <p className="mt-4 leading-relaxed text-carbon-light">{contenido.cierre}</p>
          {contenido.lema && <p className="mt-8 font-heading italic text-sage-dark">{contenido.lema}</p>}
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-sage">{contenido.marca}</p>
        </div>
      </main>
    );
  }

  /* ---------- PASOS ---------- */
  return (
    <main className="min-h-dvh bg-beige">
      <div ref={arriba} />
      <header className="sticky top-0 z-20 border-b border-beige-dark bg-beige/90 backdrop-blur-md">
        <div className="mx-auto max-w-xl px-5 pt-3 pb-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-sage-dark">{contenido.marca}</span>
            <span className="text-carbon-light tabular-nums">
              Paso {paso + 1} de {secciones.length}
            </span>
          </div>
          <div
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-beige-dark"
            role="progressbar"
            aria-valuenow={progreso}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso de la encuesta"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-sage to-gold transition-[width] duration-500 ease-out-expo"
              style={{ width: `${progreso}%` }}
            />
          </div>
        </div>
      </header>

      <div key={paso} className="mx-auto max-w-xl px-5 pt-6 pb-40 animate-fade-in">
        <h2 className="font-heading text-2xl text-carbon">{seccion.titulo}</h2>

        {seccion.mostrarPropuesta && contenido.propuesta && (
          <section className="mt-5 rounded-2xl bg-carbon p-5 text-beige-light shadow-xl shadow-carbon/10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">La propuesta que queremos validar</p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-beige-dark/95">{contenido.propuesta}</p>
            {contenido.promesa && (
              <p className="mt-4 border-l-2 border-gold pl-3 font-heading text-lg italic text-white">{contenido.promesa}</p>
            )}
          </section>
        )}

        <div className="mt-6 space-y-6">
          {preguntasPaso.map((p) => (
            <PreguntaCampo
              key={p.codigo}
              p={p}
              n={numero.get(p.codigo)!}
              r={r}
              set={set}
              error={errores[p.codigo]}
              autoriza={autoriza}
              setAutoriza={(v) => {
                setAutoriza(v);
                set(p.codigo, r[p.codigo]);
              }}
              privacidad={contenido.privacidad}
            />
          ))}
        </div>

        {/* Campo trampa anti-spam: invisible para personas */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            No llenar
            <input ref={trampa} type="text" tabIndex={-1} autoComplete="off" name="sitio_web" />
          </label>
        </div>
      </div>

      <BarraInferior>
        {errorGeneral && (
          <p role="alert" className="mb-2 rounded-lg bg-[#B4483C]/10 px-3 py-2 text-center text-sm text-[#8F3A30]">
            {errorGeneral}
          </p>
        )}
        <div className="flex gap-3">
          <button onClick={atras} disabled={enviando} className="btn-secundario">
            Atrás
          </button>
          <button onClick={siguiente} disabled={enviando} className="btn-primario flex-1">
            {enviando ? "Enviando…" : ultimo ? "Enviar respuestas" : "Siguiente"}
            {!enviando && !ultimo && <Flecha />}
          </button>
        </div>
      </BarraInferior>
    </main>
  );
}

/* ================= Componentes ================= */

function BarraInferior({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-beige-dark bg-beige-light/95 backdrop-blur-md">
      <div className="mx-auto max-w-xl px-5 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">{children}</div>
    </div>
  );
}

function Flecha() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tarjeta({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <section className="rounded-2xl border border-beige-dark bg-white p-5 shadow-sm">
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">{titulo}</h2>
      <p className="mt-2 leading-relaxed text-carbon-light">{texto}</p>
    </section>
  );
}

type CampoProps = {
  p: Pregunta;
  n: number;
  r: Respuestas;
  set: (codigo: string, v: Respuestas[string]) => void;
  error?: string;
  autoriza: boolean;
  setAutoriza: (v: boolean) => void;
  privacidad: ContenidoEncuesta["privacidad"];
};

function PreguntaCampo({ p, n, r, set, error, autoriza, setAutoriza, privacidad }: CampoProps) {
  const otro = valorOtro(p);
  const v = r[p.codigo];
  const idError = `err-${p.codigo}`;

  const textoOtro = (visible: boolean) =>
    visible && (
      <input
        type="text"
        value={(r[claveOtro(p.codigo)] as string) ?? ""}
        onChange={(e) => set(claveOtro(p.codigo), e.target.value)}
        maxLength={MAX_OTRO}
        placeholder="¿Cuál? (opcional)"
        className="campo mt-2"
        aria-label={`Especifica otra opción para la pregunta ${n}`}
      />
    );

  return (
    <fieldset
      id={`q-${p.codigo}`}
      aria-describedby={error ? idError : undefined}
      aria-invalid={!!error}
      className={`scroll-mt-28 rounded-2xl border bg-white p-4 sm:p-5 shadow-sm transition-colors ${
        error ? "border-[#B4483C]/60" : "border-beige-dark"
      }`}
    >
      <legend className="sr-only">{p.enunciado}</legend>
      <div className="flex gap-3">
        <span className="mt-0.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-sage/12 text-xs font-semibold text-sage-dark tabular-nums">
          {n}
        </span>
        <div className="flex-1">
          <p className="font-medium leading-snug text-carbon" aria-hidden>
            {p.enunciado}
            {p.obligatoria && <span className="ml-1 text-gold-dark" title="Obligatoria">*</span>}
          </p>
          {p.ayuda && <p className="mt-1 text-sm leading-relaxed text-carbon-light">{p.ayuda}</p>}
        </div>
      </div>

      <div className="mt-4">
        {(p.tipo === "unica" || p.tipo === "likert") && (
          <div className="space-y-2">
            {p.opciones.map((o) => {
              const activo = v === o.valor;
              return (
                <div key={o.valor}>
                  <label className={`opcion ${activo ? "opcion-activa" : ""}`}>
                    <input
                      type="radio"
                      name={p.codigo}
                      value={o.valor}
                      checked={activo}
                      onChange={() => set(p.codigo, o.valor)}
                      className="sr-only"
                    />
                    {p.tipo === "likert" && o.valor !== "na" ? (
                      <span className={`escala ${activo ? "escala-activa" : ""}`}>{o.valor}</span>
                    ) : (
                      <span className={`radio ${activo ? "radio-activo" : ""}`} aria-hidden />
                    )}
                    <span className="flex-1">{o.etiqueta}</span>
                  </label>
                  {o.valor === otro && textoOtro(activo)}
                </div>
              );
            })}
          </div>
        )}

        {p.tipo === "multiple" && (
          <div className="space-y-2">
            {p.opciones.map((o) => {
              const lista = Array.isArray(v) ? v : [];
              const activo = lista.includes(o.valor);
              const toggle = () => {
                let nueva = activo ? lista.filter((x) => x !== o.valor) : [...lista, o.valor];
                if (!activo && p.config.excluyente) {
                  nueva = o.valor === p.config.excluyente ? [o.valor] : nueva.filter((x) => x !== p.config.excluyente);
                }
                set(p.codigo, nueva);
              };
              return (
                <div key={o.valor}>
                  <label className={`opcion ${activo ? "opcion-activa" : ""}`}>
                    <input type="checkbox" checked={activo} onChange={toggle} className="sr-only" />
                    <span className={`check ${activo ? "check-activo" : ""}`} aria-hidden>
                      {activo && (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5">
                          <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="flex-1">{o.etiqueta}</span>
                  </label>
                  {o.valor === otro && textoOtro(activo)}
                </div>
              );
            })}
          </div>
        )}

        {p.tipo === "abierta" && (
          <div>
            <textarea
              value={(v as string) ?? ""}
              onChange={(e) => set(p.codigo, e.target.value)}
              maxLength={MAX_ABIERTA}
              rows={4}
              placeholder="Escribe tu respuesta…"
              aria-label={p.enunciado}
              className="campo min-h-28 resize-y"
            />
            <p className="mt-1 text-right text-xs text-carbon-light/70 tabular-nums">
              {((v as string) ?? "").length}/{MAX_ABIERTA}
            </p>
          </div>
        )}

        {p.tipo === "contacto" && (
          <div className="space-y-3">
            {(p.config.campos ?? []).map((c) => {
              const obj = (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, string>;
              return (
                <label key={c.clave} className="block">
                  <span className="mb-1 block text-sm font-medium text-carbon-light">{c.etiqueta}</span>
                  <input
                    type={c.tipo}
                    inputMode={c.tipo === "tel" ? "tel" : c.tipo === "email" ? "email" : undefined}
                    autoComplete={c.autocomplete}
                    value={obj[c.clave] ?? ""}
                    onChange={(e) => set(p.codigo, { ...obj, [c.clave]: e.target.value })}
                    maxLength={200}
                    className="campo"
                  />
                </label>
              );
            })}

            <div className="rounded-xl bg-beige p-4 text-sm leading-relaxed text-carbon-light">
              <p className="font-semibold text-carbon">Aviso de privacidad</p>
              <p className="mt-1">
                Responsable: {privacidad.responsable} ·{" "}
                <a className="underline decoration-sage/50 underline-offset-2" href={`mailto:${privacidad.correo}`}>
                  {privacidad.correo}
                </a>
              </p>
              <p className="mt-2">{privacidad.texto}</p>
            </div>

            <label className={`opcion items-start ${autoriza ? "opcion-activa" : ""}`}>
              <input type="checkbox" checked={autoriza} onChange={(e) => setAutoriza(e.target.checked)} className="sr-only" />
              <span className={`check mt-0.5 ${autoriza ? "check-activo" : ""}`} aria-hidden>
                {autoriza && (
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5">
                    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span className="flex-1 text-sm">{privacidad.consentimiento}</span>
            </label>
          </div>
        )}
      </div>

      {error && (
        <p id={idError} role="alert" className="mt-3 text-sm font-medium text-[#8F3A30]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
