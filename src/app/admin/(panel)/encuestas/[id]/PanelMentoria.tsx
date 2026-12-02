import Link from "next/link";
import type { Destacado, FilaCompleta } from "@/lib/lp/db";
import { pendientesInstitucionales } from "@/lib/lp/plantilla";
import type { Encuesta, Pregunta } from "@/lib/lp/tipos";
import {
  borrarDestacado,
  borrarRespuesta,
  cambiarEstado,
  configurarInforme,
  guardarDestacado,
  guardarInstitucional,
  guardarPropuestaFinal,
  marcarValidez,
} from "../../../actions";
import Copiar from "../../Copiar";

const META = 20;
const MOTIVOS: Record<string, string> = { prueba: "Prueba", duplicado: "Duplicado", no_cliente: "No es cliente", otro: "Otro motivo" };
const fecha = (s: string) =>
  new Date(s).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" });

type Props = {
  encuesta: Encuesta;
  preguntas: Pregunta[];
  filas: FilaCompleta[];
  destacados: Destacado[];
  base: string;
  vista: string;
};

export default function PanelMentoria({ encuesta, preguntas, filas, destacados, base, vista }: Props) {
  const id = encuesta.id;
  const enlace = `${base}/e/${encuesta.slug}`;
  const abiertas = preguntas.filter((p) => p.tipo === "abierta");
  const contacto = preguntas.find((p) => p.tipo === "contacto");
  const validas = filas.filter((f) => f.valida);
  const invalidas = filas.filter((f) => !f.valida);
  const conContacto = validas.filter((f) => f.autoriza_contacto).length;
  const pct = Math.min(100, Math.round((validas.length / META) * 100));
  const pendientes = pendientesInstitucionales(encuesta.contenido);
  const yaDestacado = new Set(destacados.map((d) => `${d.respuesta_id}:${d.pregunta_codigo}`));
  const numeroDe = new Map([...filas].reverse().map((f, i) => [f.id, i + 1]));
  const temaDe = (codigo: string) => preguntas.find((p) => p.codigo === codigo)?.config.tema ?? codigo;
  const nombre = (f: FilaCompleta) => {
    const c = contacto ? (f.datos[contacto.codigo] as Record<string, string> | undefined) : undefined;
    return [c?.nombres, c?.apellidos].filter(Boolean).join(" ") || "Anónima";
  };

  const tabs = [
    { id: "preguntas", label: "Por pregunta" },
    { id: "personas", label: `Por persona (${filas.length})` },
    { id: "destacadas", label: `Destacadas (${destacados.length})` },
    { id: "propuesta", label: "Propuesta final" },
    { id: "datos", label: `Datos institucionales${pendientes.length ? " ⚠" : ""}` },
  ];
  const actual = tabs.some((t) => t.id === vista) ? vista : "preguntas";

  return (
    <div>
      <Link href="/admin" className="text-sm text-sage-dark hover:underline">
        ← Encuestas
      </Link>

      <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
              encuesta.estado === "abierta" ? "bg-teal/15 text-[#3F6462]" : encuesta.estado === "borrador" ? "bg-gold/15 text-gold-dark" : "bg-carbon/10 text-carbon-light"
            }`}
          >
            {encuesta.estado}
          </span>
          <h1 className="mt-2 font-heading text-2xl leading-tight text-carbon lg:text-4xl">{encuesta.titulo}</h1>
        </div>
        <div className="flex flex-wrap gap-2 lg:shrink-0 lg:flex-nowrap">
          <a href={enlace} target="_blank" rel="noopener noreferrer" className="btn-secundario !min-h-10 text-sm">
            {encuesta.estado === "abierta" ? "Abrir encuesta" : "Vista previa"}
          </a>
          <Copiar texto={enlace} etiqueta="Copiar enlace" className="btn-secundario !min-h-10 text-sm" />
          <form action={cambiarEstado}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="estado" value={encuesta.estado === "abierta" ? "cerrada" : "abierta"} />
            <button className={encuesta.estado === "abierta" ? "btn-secundario !min-h-10 text-sm" : "btn-primario !min-h-10 text-sm"}>
              {encuesta.estado === "abierta" ? "Cerrar encuesta" : "Publicar encuesta"}
            </button>
          </form>
          <a href={`/admin/encuestas/${id}/csv`} className="btn-secundario !min-h-10 text-sm">
            CSV
          </a>
        </div>
      </div>

      {encuesta.estado !== "abierta" && (
        <div className="mt-5 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm text-carbon">
          <p className="font-semibold">La encuesta no está publicada.</p>
          <p className="mt-1 text-carbon-light">
            Quien abra el enlace verá “no disponible”. Con tu sesión abierta puedes usar <strong>Vista previa</strong> y enviar respuestas de prueba (se
            marcan como prueba y no cuentan).
            {pendientes.length > 0 && (
              <>
                {" "}
                Antes de publicar, confirma en <Link href="?vista=datos" className="underline">Datos institucionales</Link>: {pendientes.join(", ")}.
              </>
            )}
          </p>
        </div>
      )}

      {/* Indicadores */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <div className="col-span-2 rounded-2xl bg-carbon p-5 text-beige-light md:col-span-1">
          <p className="text-xs text-beige-dark/70">Respuestas válidas</p>
          <p className="mt-1 font-heading text-4xl tabular-nums">
            {validas.length}
            <span className="ml-1 text-lg text-beige-dark/60">/ {META}</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-sage-light to-gold" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Kpi titulo="Diligenciaron" valor={filas.length} nota="todas las respuestas recibidas" />
        <Kpi titulo="No válidas" valor={invalidas.length} nota="pruebas, duplicados o no clientes" />
        <Kpi titulo="Dejaron contacto" valor={conContacto} nota="con autorización expresa" />
        <Kpi titulo="Destacadas" valor={destacados.length} nota="para la diapositiva 4" />
      </div>

      {/* Informe */}
      <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/[0.08] to-sage/[0.06] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">Presentación para la mentoría · 5 diapositivas</p>
          <p className="mt-1 text-sm text-carbon-light">Instrumento, preguntas, participación, respuestas destacadas y propuesta validada.</p>
          {encuesta.informe_publico && encuesta.informe_token && (
            <p className="mt-2 break-all font-mono text-xs text-carbon">{`${base}/i/${encuesta.informe_token}`}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 lg:shrink-0">
          <Link href={`/admin/informe/${id}`} className="btn-primario !min-h-10 text-sm">
            ▶ Ver / presentar
          </Link>
          {encuesta.contenido.analisis && (
            <Link href={`/admin/analisis/${id}`} className="btn-secundario !min-h-10 text-sm">
              Ver análisis
            </Link>
          )}
          {encuesta.informe_publico && encuesta.informe_token ? (
            <>
              <Copiar texto={`${base}/i/${encuesta.informe_token}`} etiqueta="Copiar enlace privado" className="btn-secundario !min-h-10 text-sm" />
              <form action={configurarInforme}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="accion" value="desactivar" />
                <button className="btn-secundario !min-h-10 text-sm">Desactivar enlace</button>
              </form>
            </>
          ) : (
            <form action={configurarInforme}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="accion" value="activar" />
              <button className="btn-secundario !min-h-10 text-sm">Activar enlace privado</button>
            </form>
          )}
        </div>
      </section>

      <nav className="mt-8 flex gap-1 overflow-x-auto border-b border-beige-dark">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`?vista=${t.id}`}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium ${
              actual === t.id ? "border-sage text-carbon" : "border-transparent text-carbon-light hover:text-carbon"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {/* POR PREGUNTA: agrupado por tema; aquí se destacan aportes */}
      {actual === "preguntas" && (
        <div className="mt-6 space-y-6">
          {abiertas.map((p, i) => {
            const resp = validas.filter((f) => typeof f.datos[p.codigo] === "string" && f.datos[p.codigo]);
            return (
              <section key={p.codigo} className="rounded-2xl border border-beige-dark bg-white p-5 lg:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sage">
                  P{i + 1} · {p.config.tema}
                </p>
                <h2 className="mt-1 font-medium leading-snug text-carbon lg:text-lg">{p.enunciado}</h2>
                <p className="mt-1 text-xs text-carbon-light">{resp.length} respuestas válidas</p>
                <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                  {resp.map((f) => {
                    const t = f.datos[p.codigo] as string;
                    const marcado = yaDestacado.has(`${f.id}:${p.codigo}`);
                    return (
                      <li key={f.id} className={`rounded-xl border p-4 text-sm ${marcado ? "border-gold/50 bg-gold/[0.06]" : "border-beige-dark bg-beige-light"}`}>
                        <p className="leading-relaxed text-carbon">{t}</p>
                        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-carbon-light">
                          <span>
                            #{numeroDe.get(f.id)} · {fecha(f.created_at)}
                          </span>
                          {marcado && <span className="rounded-full bg-gold/20 px-2 py-0.5 font-semibold text-gold-dark">★ Destacada</span>}
                        </div>
                        {!marcado && (
                          <details className="mt-3">
                            <summary className="cursor-pointer text-xs font-semibold text-sage-dark">★ Destacar este aporte</summary>
                            <form action={guardarDestacado} className="mt-3 space-y-2">
                              <input type="hidden" name="encuesta_id" value={id} />
                              <input type="hidden" name="respuesta_id" value={f.id} />
                              <input type="hidden" name="pregunta_codigo" value={p.codigo} />
                              <label className="block text-xs text-carbon-light">
                                Extracto (quita nombres o datos que identifiquen a la persona)
                                <textarea name="extracto" defaultValue={t} rows={3} className="campo mt-1 !text-sm" required />
                              </label>
                              <label className="block text-xs text-carbon-light">
                                ¿Por qué ayuda a validar o ajustar la propuesta?
                                <textarea name="explicacion" rows={2} className="campo mt-1 !text-sm" />
                              </label>
                              <button className="btn-primario !min-h-9 text-xs">Guardar destacada</button>
                            </form>
                          </details>
                        )}
                      </li>
                    );
                  })}
                  {!resp.length && <li className="text-sm text-carbon-light">Aún no hay respuestas válidas.</li>}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {/* POR PERSONA: validez */}
      {actual === "personas" && (
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {filas.map((f) => {
            const c = contacto ? (f.datos[contacto.codigo] as Record<string, string> | undefined) : undefined;
            return (
              <article key={f.id} className={`rounded-2xl border bg-white p-5 ${f.valida ? "border-beige-dark" : "border-[#B4483C]/30 opacity-80"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-carbon">
                      #{numeroDe.get(f.id)} · {nombre(f)}
                    </p>
                    {(c?.organizacion || c?.calidad) && (
                      <p className="text-sm text-carbon-light">{[c?.organizacion, c?.calidad].filter(Boolean).join(" · ")}</p>
                    )}
                    <p className="text-xs text-carbon-light">{fecha(f.created_at)}</p>
                  </div>
                  <form action={marcarValidez} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={f.id} />
                    <input type="hidden" name="encuesta_id" value={id} />
                    <select
                      name="motivo"
                      defaultValue={f.valida ? "valida" : f.motivo_invalida ?? "otro"}
                      className={`rounded-lg border px-2 py-1.5 text-sm ${f.valida ? "border-teal/40 bg-teal/10 text-[#2B4D4A]" : "border-[#B4483C]/40 bg-[#B4483C]/10 text-[#8F3A30]"}`}
                      aria-label="Validez de la respuesta"
                    >
                      <option value="valida">✓ Válida</option>
                      {Object.entries(MOTIVOS).map(([k, v]) => (
                        <option key={k} value={k}>
                          ✗ No válida: {v}
                        </option>
                      ))}
                    </select>
                    <button className="rounded-lg border border-beige-dark px-2.5 py-1.5 text-xs text-carbon-light hover:bg-beige">Guardar</button>
                  </form>
                </div>
                <dl className="mt-4 space-y-3 text-sm">
                  {abiertas.map((p, i) => (
                    <div key={p.codigo}>
                      <dt className="text-xs text-carbon-light">
                        P{i + 1}. {p.config.tema}
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-carbon">{(f.datos[p.codigo] as string) || "—"}</dd>
                    </div>
                  ))}
                  {c && (
                    <div className="rounded-xl bg-beige p-3">
                      <dt className="text-xs font-medium text-carbon-light">Contacto (autorizado)</dt>
                      <dd className="mt-1 text-carbon">
                        {Object.values(c).join(" · ")}
                        {f.autoriza_info && <span className="ml-2 text-xs text-[#2B4D4A]">· acepta información futura</span>}
                      </dd>
                    </div>
                  )}
                </dl>
                <form action={borrarRespuesta} className="mt-4 border-t border-beige-dark pt-3">
                  <input type="hidden" name="id" value={f.id} />
                  <input type="hidden" name="encuesta_id" value={id} />
                  <button className="text-xs text-[#8F3A30] underline underline-offset-2">Eliminar definitivamente</button>
                </form>
              </article>
            );
          })}
          {!filas.length && <p className="text-carbon-light">Aún no hay respuestas.</p>}
        </div>
      )}

      {/* DESTACADAS */}
      {actual === "destacadas" && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {destacados.map((d) => (
            <article key={d.id} className="rounded-2xl border border-gold/40 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-dark">
                {temaDe(d.pregunta_codigo)} · respuesta #{numeroDe.get(d.respuesta_id) ?? "—"}
              </p>
              <form action={guardarDestacado} className="mt-3 space-y-2">
                <input type="hidden" name="encuesta_id" value={id} />
                <input type="hidden" name="id" value={d.id} />
                <label className="block text-xs text-carbon-light">
                  Extracto anonimizado
                  <textarea name="extracto" defaultValue={d.extracto} rows={3} className="campo mt-1 !text-sm" required />
                </label>
                <label className="block text-xs text-carbon-light">
                  Por qué aporta a la validación
                  <textarea name="explicacion" defaultValue={d.explicacion} rows={3} className="campo mt-1 !text-sm" />
                </label>
                <div className="flex items-center justify-between">
                  <button className="btn-secundario !min-h-9 text-xs">Guardar cambios</button>
                </div>
              </form>
              <form action={borrarDestacado} className="mt-2">
                <input type="hidden" name="encuesta_id" value={id} />
                <input type="hidden" name="id" value={d.id} />
                <button className="text-xs text-[#8F3A30] underline underline-offset-2">Quitar de destacadas</button>
              </form>
            </article>
          ))}
          {!destacados.length && (
            <p className="text-carbon-light">
              Aún no hay destacadas. Ve a <Link href="?vista=preguntas" className="underline">Por pregunta</Link> y usa “★ Destacar este aporte”.
            </p>
          )}
        </div>
      )}

      {/* PROPUESTA FINAL */}
      {actual === "propuesta" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="space-y-4">
            <section className="rounded-2xl bg-carbon p-5 text-beige-light">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">Propuesta evaluada (versión fusionada)</p>
              <p className="mt-2 text-sm leading-relaxed text-beige-dark/90">{encuesta.contenido.propuesta}</p>
            </section>
            <p className="rounded-xl bg-gold/10 p-4 text-sm text-carbon">
              Como indicó el docente, <strong>la propuesta final la redacta la emprendedora personalmente, sin inteligencia artificial</strong>. Este
              espacio solo la guarda para mostrarla en la diapositiva 5.
            </p>
          </div>
          <form action={guardarPropuestaFinal} className="space-y-4 rounded-2xl border border-beige-dark bg-white p-5 lg:p-6">
            <input type="hidden" name="id" value={id} />
            <label className="block">
              <span className="text-sm font-medium text-carbon">Propuesta de valor validada</span>
              <textarea name="propuesta_final" defaultValue={encuesta.propuesta_final ?? ""} rows={7} className="campo mt-1" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-carbon">Aportes que motivaron los ajustes (breve)</span>
              <textarea name="propuesta_final_aportes" defaultValue={encuesta.propuesta_final_aportes ?? ""} rows={4} className="campo mt-1" />
            </label>
            <button className="btn-primario !min-h-11 text-sm">Guardar</button>
          </form>
        </div>
      )}

      {/* DATOS INSTITUCIONALES */}
      {actual === "datos" && encuesta.contenido.institucional && (
        <form action={guardarInstitucional} className="mt-6 max-w-3xl space-y-4 rounded-2xl border border-beige-dark bg-white p-5 lg:p-6">
          <input type="hidden" name="id" value={id} />
          <p className="text-sm text-carbon-light">
            Estos datos aparecen en el encabezado, la introducción y el aviso de tratamiento de datos. Reemplaza los marcadores [entre corchetes] por los
            datos confirmados.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {(
              [
                ["razonSocial", "Nombre o razón social del responsable"],
                ["nit", "NIT"],
                ["firmante", "Nombre completo de quien firma"],
                ["cargo", "Cargo de quien firma"],
                ["correo", "Correo o dirección oficial (atención de datos)"],
                ["telefono", "Teléfono oficial"],
              ] as const
            ).map(([k, etiqueta]) => {
              const valor = encuesta.contenido.institucional![k];
              return (
                <label key={k} className="block">
                  <span className="text-sm font-medium text-carbon">{etiqueta}</span>
                  <input name={k} defaultValue={valor} className={`campo mt-1 ${/\[.*\]/.test(valor) ? "!border-gold" : ""}`} />
                </label>
              );
            })}
            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-carbon">Enlace a una política propia (opcional)</span>
              <input name="politica" defaultValue={encuesta.contenido.institucional.politica ?? ""} className="campo mt-1" placeholder="https://…" />
              <span className="mt-1 block text-xs text-carbon-light">
                Si lo dejas vacío, la encuesta enlaza a la{" "}
                <a href="/politica-de-datos" target="_blank" rel="noopener" className="text-sage-dark underline">
                  política general
                </a>{" "}
                (se edita en «Datos», arriba).
              </span>
            </label>
          </div>
          <button className="btn-primario !min-h-11 text-sm">Guardar datos</button>
        </form>
      )}
    </div>
  );
}

function Kpi({ titulo, valor, nota }: { titulo: string; valor: number; nota: string }) {
  return (
    <div className="rounded-2xl border border-beige-dark bg-white p-5">
      <p className="text-xs text-carbon-light">{titulo}</p>
      <p className="mt-1 font-heading text-4xl text-carbon">{valor}</p>
      <p className="mt-1 text-xs leading-snug text-carbon-light">{nota}</p>
    </div>
  );
}
