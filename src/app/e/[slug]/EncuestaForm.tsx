"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { ContenidoEncuesta, Pregunta, Respuestas } from "@/lib/lp/tipos";
import { campoConFalla, claveOtro, errorPregunta, MAX_ABIERTA, MAX_OTRO, valorOtro } from "@/lib/lp/validar";
import { enviarRespuesta } from "./actions";

type Props = { slug: string; contenido: ContenidoEncuesta; preguntas: Pregunta[]; vistaPrevia?: boolean };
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

export default function EncuestaForm({ slug, contenido, preguntas, vistaPrevia }: Props) {
  const clave = `lp-encuesta-${slug}`;
  const secciones = useMemo(
    () => contenido.secciones.filter((s) => preguntas.some((p) => p.seccion === s.id)),
    [contenido.secciones, preguntas],
  );
  // Numeración solo de las preguntas (el bloque de contacto no lleva número).
  const numero = useMemo(
    () => new Map(preguntas.filter((p) => p.tipo !== "contacto").map((p, i) => [p.codigo, i + 1])),
    [preguntas],
  );

  // Encuestas con datos institucionales: aceptar la política es requisito para empezar.
  const pideAceptacion = !!contenido.institucional && preguntas.some((p) => p.config.requiereAutorizacion);
  const politicaUrl = contenido.institucional ? contenido.institucional.politica || "/politica-de-datos" : undefined;
  const [vista, setVista] = useState<Vista>("intro");
  const [paso, setPaso] = useState(0);
  const [r, setR] = useState<Respuestas>({});
  const [autoriza, setAutoriza] = useState(false);
  const [autorizaInfo, setAutorizaInfo] = useState(false);
  const [alertaAceptar, setAlertaAceptar] = useState(false);
  const bloqueAceptar = useRef<HTMLElement>(null);
  const [fuePrueba, setFuePrueba] = useState(false);
  const [inicio, setInicio] = useState(0);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, startTransition] = useTransition();
  const trampa = useRef<HTMLInputElement>(null);
  const arriba = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (vista === "pasos") guardar(clave, { r, autoriza, autorizaInfo, paso, inicio });
  }, [vista, r, autoriza, autorizaInfo, paso, inicio, clave]);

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
      // Lleva a la persona al campo exacto que falta (o al mensaje de error), por encima de la barra inferior.
      const pq = preguntas.find((x) => x.codigo === primero);
      const clave = pq?.tipo === "contacto" ? campoConFalla(pq, r) : null;
      const destino =
        (clave && document.getElementById(`campo-${primero}-${clave}`)) || document.getElementById(`err-${primero}`) || document.getElementById(`q-${primero}`);
      requestAnimationFrame(() => {
        destino?.scrollIntoView({ behavior: "smooth", block: "center" });
        if (destino instanceof HTMLInputElement) destino.focus({ preventScroll: true });
      });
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
        autorizaInfo,
        inicio,
        trampa: trampa.current?.value ?? "",
      });
      if (res.ok) {
        guardar(clave, null);
        setFuePrueba(!!res.prueba);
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
    if (pideAceptacion && !autoriza) {
      // Lleva a la persona a la casilla que falta y la resalta.
      setAlertaAceptar(true);
      bloqueAceptar.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    // Restaurar avance guardado en este navegador (si lo hay).
    const s = leer(clave);
    if (s?.r) {
      setR(s.r);
      setAutoriza(!!s.autoriza || autoriza);
      setAutorizaInfo(!!s.autorizaInfo || autorizaInfo);
      setPaso(Math.min(s.paso ?? 0, secciones.length - 1));
      setInicio(s.inicio ?? Date.now());
    } else if (!inicio) {
      setInicio(Date.now());
    }
    setVista("pasos");
    subir();
  };

  const banner = vistaPrevia && (
    <div className="relative z-50 bg-gold px-4 py-1.5 text-center text-xs font-semibold text-carbon lg:col-span-2">
      Vista previa (borrador) · las respuestas se guardan como prueba y no cuentan
    </div>
  );

  /* ---------- INTRO ---------- */
  if (vista === "intro") {
    return (
      <main className="min-h-dvh bg-beige lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {banner}
        <div className="relative overflow-hidden bg-carbon text-beige-light lg:sticky lg:top-0 lg:flex lg:h-dvh lg:items-center">
          <div aria-hidden className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sage/40 blur-3xl lg:h-[28rem] lg:w-[28rem]" />
          <div aria-hidden className="absolute -bottom-28 -left-20 h-56 w-56 rounded-full bg-gold/25 blur-3xl lg:h-96 lg:w-96" />
          <div className="relative mx-auto max-w-xl px-5 pt-10 pb-12 sm:pt-16 lg:max-w-2xl lg:px-16 xl:px-20 animate-fade-in-up">
            {contenido.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={contenido.logo.blanco} alt={contenido.marca} className="h-24 w-auto sm:h-28 lg:h-32" />
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-gold-light">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {contenido.marca}
              </p>
            )}
            {contenido.institucional?.nit && <p className="mt-3 text-xs tracking-wide text-beige-dark/60">NIT {contenido.institucional.nit}</p>}
            <h1 className="mt-5 font-heading text-[1.85rem] leading-[1.15] sm:text-4xl lg:text-5xl xl:text-[3.4rem] lg:leading-[1.08]">{contenido.titulo}</h1>
            {contenido.subtitulo && <p className="mt-4 text-[0.95rem] leading-relaxed text-beige-dark/90 lg:mt-6 lg:text-lg">{contenido.subtitulo}</p>}
            {contenido.duracion && (
              <p className="mt-6 flex items-center gap-2 text-sm text-beige-dark/80 lg:text-base">
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 flex-none text-gold-light" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" strokeLinecap="round" />
                </svg>
                <span>{contenido.duracion}</span>
              </p>
            )}
          </div>
        </div>

        <div className="lg:flex lg:min-h-dvh lg:items-center">
          <div className="mx-auto w-full max-w-xl px-5 py-8 pb-36 space-y-4 lg:px-12 lg:py-16 lg:pb-16">
            {contenido.intro && (
              <section className="rounded-2xl border border-beige-dark bg-white p-5 shadow-sm lg:p-7">
                <div className="space-y-4 leading-relaxed text-carbon-light">
                  {contenido.intro.map((t, i) => (
                    <p key={i}>{t}</p>
                  ))}
                </div>
                {contenido.institucional && (
                  <p className="mt-5 border-t border-beige-dark pt-4 text-sm">
                    <span className="block font-heading text-lg text-carbon">{contenido.institucional.firmante}</span>
                    <span className="text-carbon-light">{contenido.institucional.cargo}</span>
                  </p>
                )}
              </section>
            )}
            {contenido.quienes && <Tarjeta titulo="Quiénes somos" texto={contenido.quienes} />}
            {contenido.busca && <Tarjeta titulo="Qué buscamos conocer" texto={contenido.busca} />}
            {contenido.promesa && (
              <p className="pt-2 text-center font-heading text-lg italic text-sage-dark lg:text-left lg:text-xl">“{contenido.promesa}”</p>
            )}
            {pideAceptacion && (
              <section
                ref={bloqueAceptar}
                className="scroll-mt-6 rounded-2xl border border-beige-dark bg-white p-5 shadow-sm lg:p-6"
                aria-labelledby="antes-de-comenzar"
              >
                <h2 id="antes-de-comenzar" className="font-heading text-xl text-carbon">
                  Autorización de tratamiento de datos
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-carbon-light">
                  Responsable del tratamiento: {contenido.institucional?.razonSocial}, NIT {contenido.institucional?.nit}. Tus datos se tratan
                  conforme a la Ley 1581 de 2012.
                </p>
                <details className="mt-3 text-sm leading-relaxed text-carbon-light">
                  <summary className="cursor-pointer font-medium text-sage-dark">Ver aviso de privacidad</summary>
                  <p className="mt-2 rounded-xl bg-beige p-3">{contenido.privacidad.texto}</p>
                </details>
                <div className="mt-4 space-y-3">
                  <Casilla
                    activo={autoriza}
                    onChange={(v) => {
                      setAutoriza(v);
                      if (v) setAlertaAceptar(false);
                    }}
                    texto={contenido.privacidad.consentimiento}
                    insignia="Obligatoria"
                    alerta={alertaAceptar}
                    enlace={politicaUrl ? { frase: "Política de tratamiento de datos personales", href: politicaUrl } : undefined}
                  />
                  {contenido.privacidad.consentimientoInfo && (
                    <Casilla activo={autorizaInfo} onChange={setAutorizaInfo} texto={contenido.privacidad.consentimientoInfo} insignia="Opcional" />
                  )}
                </div>
                {alertaAceptar && !autoriza && (
                  <p role="alert" className="mt-3 text-sm font-medium text-[#8F3A30]">
                    Para comenzar, acepta la Política de tratamiento de datos personales.
                  </p>
                )}
              </section>
            )}
            <div className="hidden pt-4 lg:block">
              <button
                onClick={empezar}
                aria-disabled={pideAceptacion && !autoriza}
                className={`btn-primario w-full !min-h-14 text-lg ${pideAceptacion && !autoriza ? "opacity-45" : ""}`}
              >
                Responder encuesta
                <Flecha />
              </button>
              <p className="mt-3 text-center text-sm text-carbon-light">Tu avance se guarda automáticamente en este dispositivo.</p>
            </div>
          </div>
        </div>

        <BarraInferior className="lg:hidden">
          <button
            onClick={empezar}
            aria-disabled={pideAceptacion && !autoriza}
            className={`btn-primario w-full ${pideAceptacion && !autoriza ? "opacity-45" : ""}`}
          >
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
          {contenido.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={contenido.logo.color} alt={contenido.marca} className="mx-auto h-28 w-auto sm:h-32" />
          ) : (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-white shadow-lg shadow-sage/30">
              <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
          <h1 className="mt-6 font-heading text-3xl text-carbon">{contenido.cierreTitulo ?? "¡Gracias!"}</h1>
          <p className="mt-4 leading-relaxed text-carbon-light">{contenido.cierre}</p>
          {fuePrueba && (
            <p className="mt-6 rounded-xl bg-gold/15 px-4 py-3 text-sm text-gold-dark">
              Vista previa: esta respuesta se guardó como <strong>prueba</strong> y no cuenta en los resultados.
            </p>
          )}
          {contenido.lema && <p className="mt-8 font-heading italic text-sage-dark">{contenido.lema}</p>}
          {contenido.cierreFirma ? (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-carbon-light">{contenido.cierreFirma}</p>
          ) : (
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-sage">{contenido.marca}</p>
          )}
        </div>
      </main>
    );
  }

  /* ---------- PASOS ---------- */
  return (
    <main className="min-h-dvh bg-beige">
      {banner}
      <div ref={arriba} />

      {/* Escritorio: panel lateral fijo con los pasos */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[340px] flex-col overflow-hidden bg-carbon px-10 py-10 text-beige-light lg:flex xl:w-[380px]">
        <div aria-hidden className="absolute -top-20 -right-24 h-72 w-72 rounded-full bg-sage/35 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative">
          {contenido.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={contenido.logo.blanco} alt={contenido.marca} className="h-20 w-auto" />
          ) : (
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-gold-light">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {contenido.marca}
            </p>
          )}
          <p className="mt-5 font-heading text-2xl leading-snug">Tu opinión nos ayuda a mejorar</p>
        </div>

        <ol className="relative mt-10 space-y-1">
          {secciones.map((s, i) => {
            const hecho = i < paso;
            const actual = i === paso;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={!hecho}
                  onClick={() => {
                    setErrores({});
                    setPaso(i);
                    subir();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    actual ? "bg-white/10" : hecho ? "hover:bg-white/5" : ""
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      actual ? "bg-gold text-carbon" : hecho ? "bg-sage text-white" : "border border-white/20 text-beige-dark/60"
                    }`}
                  >
                    {hecho ? (
                      <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5">
                        <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className={`text-sm ${actual ? "font-semibold text-white" : hecho ? "text-beige-dark" : "text-beige-dark/55"}`}>
                    {s.titulo}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="relative mt-auto">
          <div className="flex justify-between text-xs text-beige-dark/70">
            <span>Progreso</span>
            <span className="tabular-nums">{progreso}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-sage-light to-gold transition-[width] duration-500 ease-out-expo" style={{ width: `${progreso}%` }} />
          </div>
          {contenido.lema && <p className="mt-6 font-heading italic text-beige-dark/80">{contenido.lema}</p>}
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-beige-dark bg-beige/90 backdrop-blur-md lg:hidden">
        <div className="mx-auto max-w-xl px-5 pt-3 pb-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 font-medium text-sage-dark">
              {contenido.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={contenido.logo.color} alt="" className="h-7 w-auto" />
              )}
              {contenido.marca}
            </span>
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

      <div className="lg:ml-[340px] xl:ml-[380px]">
      <div key={paso} className="mx-auto max-w-xl px-5 pt-6 pb-40 animate-fade-in lg:max-w-3xl lg:px-12 lg:pt-14">
        <p className="hidden text-xs font-semibold uppercase tracking-[0.2em] text-sage lg:block">
          Paso {paso + 1} de {secciones.length}
        </p>
        <h2 className="font-heading text-2xl text-carbon lg:mt-2 lg:text-4xl">{seccion.titulo}</h2>
        {seccion.indicacion && <p className="mt-2 text-sm leading-relaxed text-carbon-light lg:text-base">{seccion.indicacion}</p>}

        {seccion.mostrarPropuesta && contenido.propuesta && (
          <section className="mt-5 rounded-2xl bg-carbon p-5 text-beige-light shadow-xl shadow-carbon/10 lg:mt-8 lg:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">Nuestra propuesta de valor</p>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-beige-dark/95 lg:text-lg lg:leading-relaxed">{contenido.propuesta}</p>
            {contenido.promesa && (
              <p className="mt-4 border-l-2 border-gold pl-3 font-heading text-lg italic text-white lg:text-2xl">{contenido.promesa}</p>
            )}
          </section>
        )}

        <div className="mt-6 space-y-6 lg:mt-8">
          {preguntasPaso.map((p) => (
            <PreguntaCampo
              key={p.codigo}
              p={p}
              n={numero.get(p.codigo) ?? 0}
              r={r}
              set={set}
              error={errores[p.codigo]}
              autoriza={autoriza}
              setAutoriza={(v) => {
                setAutoriza(v);
                set(p.codigo, r[p.codigo]);
              }}
              autorizaInfo={autorizaInfo}
              setAutorizaInfo={setAutorizaInfo}
              privacidad={contenido.privacidad}
              politicaUrl={contenido.institucional ? contenido.institucional.politica || "/politica-de-datos" : undefined}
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
      </div>

      <BarraInferior className="lg:left-[340px] xl:left-[380px]" interior="max-w-xl lg:max-w-3xl lg:px-12">
        {errorGeneral && (
          <p role="alert" className="mb-2 rounded-lg bg-[#B4483C]/10 px-3 py-2 text-center text-sm text-[#8F3A30]">
            {errorGeneral}
          </p>
        )}
        <div className="flex gap-3 lg:justify-between">
          <button onClick={atras} disabled={enviando} className="btn-secundario lg:px-8">
            Atrás
          </button>
          <button onClick={siguiente} disabled={enviando} className="btn-primario flex-1 lg:max-w-xs">
            {enviando ? "Enviando…" : ultimo ? "Enviar respuestas" : "Siguiente"}
            {!enviando && !ultimo && <Flecha />}
          </button>
        </div>
      </BarraInferior>
    </main>
  );
}

/* ================= Componentes ================= */

function BarraInferior({ children, className = "", interior = "max-w-xl" }: { children: React.ReactNode; className?: string; interior?: string }) {
  return (
    <div className={`fixed inset-x-0 bottom-0 z-30 border-t border-beige-dark bg-beige-light/95 backdrop-blur-md ${className}`}>
      <div className={`mx-auto px-5 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] ${interior}`}>{children}</div>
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
  autorizaInfo: boolean;
  setAutorizaInfo: (v: boolean) => void;
  privacidad: ContenidoEncuesta["privacidad"];
  politicaUrl?: string;
};

function Casilla({
  activo,
  onChange,
  texto,
  insignia,
  alerta,
  enlace,
}: {
  activo: boolean;
  onChange: (v: boolean) => void;
  texto: string;
  insignia?: string;
  alerta?: boolean;
  /** Convierte en enlace la primera aparición de `frase` dentro del texto. */
  enlace?: { frase: string; href: string };
}) {
  const i = enlace ? texto.indexOf(enlace.frase) : -1;
  return (
    <label className={`opcion items-start ${activo ? "opcion-activa" : ""} ${alerta && !activo ? "!border-gold ring-2 ring-gold/40" : ""}`}>
      <input type="checkbox" checked={activo} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
      <span className={`check mt-0.5 ${activo ? "check-activo" : ""}`} aria-hidden>
        {activo && (
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5">
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="flex-1 text-sm">
        {insignia && (
          <span className={`mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] ${insignia === "Obligatoria" ? "text-gold-dark" : "text-carbon-light/70"}`}>
            {insignia}
          </span>
        )}
        {enlace && i >= 0 ? (
          <>
            {texto.slice(0, i)}
            <a
              href={enlace.href}
              target="_blank"
              rel="noopener"
              onClick={(e) => e.stopPropagation()}
              className="font-medium text-sage-dark underline decoration-sage/60 underline-offset-2"
            >
              {enlace.frase}
            </a>
            {texto.slice(i + enlace.frase.length)}
          </>
        ) : (
          texto
        )}
      </span>
    </label>
  );
}

function PreguntaCampo({ p, n, r, set, error, autoriza, setAutoriza, autorizaInfo, setAutorizaInfo, privacidad, politicaUrl }: CampoProps) {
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
      className={`scroll-mt-28 rounded-2xl border bg-white p-4 sm:p-5 lg:p-7 shadow-sm transition-colors ${
        error ? "border-[#B4483C]/60" : "border-beige-dark"
      }`}
    >
      <legend className="sr-only">{p.enunciado}</legend>
      <div className="flex gap-3">
        {p.tipo !== "contacto" && (
          <span className="mt-0.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-sage/12 text-xs font-semibold text-sage-dark tabular-nums">
            {n}
          </span>
        )}
        <div className="flex-1">
          <p className="font-medium leading-snug text-carbon lg:text-lg" aria-hidden>
            {p.enunciado}
            {p.obligatoria && <span className="ml-1 text-gold-dark" title="Obligatoria">*</span>}
          </p>
          {p.ayuda && <p className="mt-1 text-sm leading-relaxed text-carbon-light">{p.ayuda}</p>}
        </div>
      </div>

      <div className="mt-4">
        {(p.tipo === "unica" || p.tipo === "likert") && (
          <div
            className={`grid gap-2 ${
              p.tipo === "likert"
                ? p.opciones.length > 5
                  ? "lg:grid-cols-6"
                  : "lg:grid-cols-5"
                : "lg:grid-cols-2"
            }`}
          >
            {p.opciones.map((o) => {
              const activo = v === o.valor;
              return (
                <div key={o.valor} className={o.valor === otro && activo ? "lg:col-span-2" : ""}>
                  <label className={`opcion h-full ${p.tipo === "likert" ? "lg:flex-col lg:justify-start lg:gap-2 lg:px-2 lg:py-4 lg:text-center lg:text-sm lg:hyphens-auto" : ""} ${activo ? "opcion-activa" : ""}`}>
                    <input
                      type="radio"
                      name={p.codigo}
                      value={o.valor}
                      checked={activo}
                      onChange={() => set(p.codigo, o.valor)}
                      className="sr-only"
                    />
                    {p.tipo === "likert" && o.valor !== "na" ? (
                      <span className={`escala lg:h-10 lg:w-10 lg:text-base ${activo ? "escala-activa" : ""}`}>{o.valor}</span>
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
          <div className="grid gap-2 lg:grid-cols-2">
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
                <div key={o.valor} className={o.valor === otro && activo ? "lg:col-span-2" : ""}>
                  <label className={`opcion h-full ${activo ? "opcion-activa" : ""}`}>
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
              className="campo min-h-28 resize-y lg:min-h-36"
            />
            <p className="mt-1 text-right text-xs text-carbon-light/70 tabular-nums">
              {((v as string) ?? "").length}/{MAX_ABIERTA}
            </p>
          </div>
        )}

        {p.tipo === "contacto" && (
          <div className="space-y-3">
            {(() => {
              const obj = (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, string>;
              const falta = error ? campoConFalla(p, r) : null;
              const aviso = (
                <div key="aviso" className="rounded-xl bg-beige p-4 text-sm leading-relaxed text-carbon-light">
                  <p className="font-semibold text-carbon">Aviso de tratamiento de datos</p>
                  {privacidad.responsable && (
                    <p className="mt-1">
                      Responsable: {privacidad.responsable}
                      {privacidad.correo && (
                        <>
                          {" · "}
                          <a className="underline decoration-sage/50 underline-offset-2" href={`mailto:${privacidad.correo}`}>
                            {privacidad.correo}
                          </a>
                        </>
                      )}
                    </p>
                  )}
                  <p className="mt-2">{privacidad.texto}</p>
                  {politicaUrl && (
                    <a href={politicaUrl} target="_blank" rel="noopener" className="mt-2 inline-block font-medium text-sage-dark underline decoration-sage/50 underline-offset-2">
                      Política de tratamiento de datos personales ↗
                    </a>
                  )}
                </div>
              );
              const campos = (
                <div key="campos" className="grid grid-cols-2 gap-3 animate-fade-in">
                  {(p.config.campos ?? []).map((c) => {
                    const valor = obj[c.clave] ?? "";
                    const falla = !!error && falta === c.clave;
                    const etiqueta = (
                      <>
                        {c.etiqueta}
                        {c.obligatorio && <span className="text-gold-dark"> *</span>}
                      </>
                    );
                    if (c.tipo === "opciones") {
                      return (
                        <fieldset key={c.clave} className="col-span-2">
                          <legend className="mb-2 block text-sm font-medium text-carbon-light">{etiqueta}</legend>
                          <div className={`grid gap-2 lg:grid-cols-2 ${falla ? "rounded-xl ring-2 ring-[#B4483C]/50 ring-offset-2" : ""}`}>
                            {(c.opciones ?? []).map((o, oi) => {
                              const activo = valor === o;
                              return (
                                <label key={o} className={`opcion ${activo ? "opcion-activa" : ""}`}>
                                  <input
                                    id={oi === 0 ? `campo-${p.codigo}-${c.clave}` : undefined}
                                    type="radio"
                                    name={`${p.codigo}-${c.clave}`}
                                    value={o}
                                    checked={activo}
                                    onChange={() => set(p.codigo, { ...obj, [c.clave]: o })}
                                    className="sr-only"
                                  />
                                  <span className={`radio ${activo ? "radio-activo" : ""}`} aria-hidden />
                                  <span className="flex-1">{o}</span>
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>
                      );
                    }
                    return (
                      <label key={c.clave} className={`block ${c.mitad ? "col-span-1" : "col-span-2"}`}>
                        <span className="mb-1 block text-sm font-medium text-carbon-light">{etiqueta}</span>
                        <input
                          id={`campo-${p.codigo}-${c.clave}`}
                          type={c.tipo}
                          inputMode={c.tipo === "tel" ? "tel" : c.tipo === "email" ? "email" : undefined}
                          autoComplete={c.autocomplete}
                          required={c.obligatorio}
                          aria-required={c.obligatorio || undefined}
                          aria-invalid={falla || undefined}
                          value={valor}
                          onChange={(e) => set(p.codigo, { ...obj, [c.clave]: e.target.value })}
                          maxLength={200}
                          className={`campo ${falla ? "!border-[#B4483C]" : ""}`}
                        />
                      </label>
                    );
                  })}
                </div>
              );
              const consentimiento = (
                <Casilla key="ok" activo={autoriza} onChange={setAutoriza} texto={privacidad.consentimiento} />
              );
              if (!p.config.requiereAutorizacion) return [campos, aviso, consentimiento];
              // Si ya autorizó (al inicio o aquí), se muestran los campos; si no, primero el aviso y la autorización.
              if (!autoriza) return [aviso, consentimiento];
              return [
                campos,
                !politicaUrl && privacidad.consentimientoInfo && (
                  <Casilla key="info" activo={autorizaInfo} onChange={setAutorizaInfo} texto={privacidad.consentimientoInfo} />
                ),
                politicaUrl && (
                  <p key="nota" className="text-xs text-carbon-light">
                    Tratamos tus datos según la Ley 1581 de 2012 y nuestra{" "}
                    <a href={politicaUrl} target="_blank" rel="noopener" className="text-sage-dark underline decoration-sage/50 underline-offset-2">
                      Política de tratamiento de datos personales
                    </a>
                    .
                  </p>
                ),
              ];
            })()}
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
