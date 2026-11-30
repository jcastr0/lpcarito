import Link from "next/link";
import { notFound } from "next/navigation";
import { db, destacadosDe, encuestaPorId, preguntasDe, respuestasDe } from "@/lib/lp/db";
import PanelMentoria from "./PanelMentoria";
import { resumir, textoRespuesta, type FilaRespuesta } from "@/lib/lp/resumen";
import { urlBase } from "@/lib/lp/url";
import type { Pregunta } from "@/lib/lp/tipos";
import { evaluarCriterios } from "@/lib/lp/informe";
import { borrarRespuesta, cambiarEstado, configurarInforme } from "../../../actions";
import Copiar from "../../Copiar";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ vista?: string; r?: string }> };

const META = 20;

const fecha = (s: string) =>
  new Date(s).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" });
const fechaCorta = (s: string) =>
  new Date(s).toLocaleString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { vista = "resumen", r: seleccion } = await searchParams;
  const encuesta = await encuestaPorId(id);
  if (!encuesta) notFound();

  if (encuesta.contenido.informe === "mentoria") {
    const [preguntasM, filasM, destacados, baseM] = await Promise.all([preguntasDe(id), respuestasDe(id), destacadosDe(id), urlBase()]);
    return <PanelMentoria encuesta={encuesta} preguntas={preguntasM} filas={filasM} destacados={destacados} base={baseM} vista={vista} />;
  }

  const [preguntas, { data }, base] = await Promise.all([
    preguntasDe(id),
    db().from("lp04").select("id, created_at, datos, autoriza_contacto").eq("encuesta_id", id).order("created_at", { ascending: false }),
    urlBase(),
  ]);
  const filas = (data ?? []) as FilaRespuesta[];
  const resumen = resumir(preguntas, filas);
  const porCodigo = Object.fromEntries(resumen.map((x) => [x.p.codigo, x]));
  const indicador = (codigo: string) => {
    const x = porCodigo[codigo];
    return x && x.tipo === "opciones" ? x : null;
  };
  const claridad = indicador("p05_claridad");
  const relevancia = indicador("p06_relevancia");
  const interes = indicador("p09_interes");
  const contacto = preguntas.find((p) => p.tipo === "contacto");
  const pregunta = (codigo: string) => preguntas.find((p) => p.codigo === codigo);
  const autorizados = filas.filter((f) => f.autoriza_contacto).length;
  const enlace = `${base}/e/${encuesta.slug}`;
  const pct = Math.min(100, Math.round((filas.length / META) * 100));

  const criterios = evaluarCriterios(encuesta.contenido.criterios, preguntas, filas).map((c) => ({ texto: c.texto, ok: c.ok, detalle: c.valor }));

  const seleccionada = filas.find((f) => f.id === seleccion) ?? filas[0];
  const nombreDe = (f: FilaRespuesta) => {
    const c = contacto ? (f.datos[contacto.codigo] as Record<string, string> | undefined) : undefined;
    return c?.nombre || c?.organizacion || "Anónima";
  };
  const corto = (p: Pregunta | undefined, f: FilaRespuesta) => (p ? textoRespuesta(p, f.datos) : "") || "—";

  const tabs = [
    { id: "resumen", label: "Resumen" },
    { id: "respuestas", label: `Respuestas (${filas.length})` },
  ];

  return (
    <div>
      <Link href="/admin" className="text-sm text-sage-dark hover:underline">
        ← Encuestas
      </Link>

      {/* Encabezado */}
      <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
              encuesta.estado === "abierta" ? "bg-teal/15 text-[#3F6462]" : "bg-carbon/10 text-carbon-light"
            }`}
          >
            {encuesta.estado}
          </span>
          <h1 className="mt-2 font-heading text-2xl leading-tight text-carbon lg:text-4xl">{encuesta.titulo}</h1>
        </div>
        <div className="flex flex-wrap gap-2 lg:shrink-0 lg:flex-nowrap">
          <Copiar texto={enlace} etiqueta="Copiar enlace" className="btn-secundario !min-h-10 text-sm" />
          <a href={enlace} target="_blank" rel="noopener noreferrer" className="btn-secundario !min-h-10 text-sm">
            Abrir encuesta
          </a>
          <form action={cambiarEstado}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="estado" value={encuesta.estado === "abierta" ? "cerrada" : "abierta"} />
            <button className="btn-secundario !min-h-10 text-sm">{encuesta.estado === "abierta" ? "Cerrar encuesta" : "Abrir encuesta"}</button>
          </form>
          <a href={`/admin/encuestas/${id}/csv`} className="btn-primario !min-h-10 text-sm">
            Descargar CSV
          </a>
        </div>
      </div>

      {/* Informe para la mentoría */}
      <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/[0.08] to-sage/[0.06] p-5 lg:flex-row lg:items-center lg:justify-between lg:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">Informe de resultados</p>
          <p className="mt-1 text-sm text-carbon-light">
            Para la mentoría: modo presentación a pantalla completa, PDF y enlace privado de solo lectura (sin datos de contacto).
          </p>
          {encuesta.informe_publico && encuesta.informe_token && (
            <p className="mt-2 break-all font-mono text-xs text-carbon">{`${base}/i/${encuesta.informe_token}`}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 lg:shrink-0">
          <Link href={`/admin/informe/${id}`} className="btn-primario !min-h-10 text-sm">
            ▶ Ver / presentar informe
          </Link>
          {encuesta.informe_publico && encuesta.informe_token ? (
            <>
              <Copiar texto={`${base}/i/${encuesta.informe_token}`} etiqueta="Copiar enlace privado" className="btn-secundario !min-h-10 text-sm" />
              <form action={configurarInforme}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="accion" value="nuevo" />
                <button className="btn-secundario !min-h-10 text-sm" title="Invalida el enlace anterior">Generar otro</button>
              </form>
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

      {/* Indicadores */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <div className="col-span-2 rounded-2xl bg-carbon p-5 text-beige-light md:col-span-1">
          <p className="text-xs text-beige-dark/70">Respuestas</p>
          <p className="mt-1 font-heading text-4xl tabular-nums">
            {filas.length}
            <span className="ml-1 text-lg text-beige-dark/60">/ {META}</span>
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-sage-light to-gold" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Kpi titulo="Claridad" valor={claridad?.promedio ? claridad.promedio.toFixed(1) : "—"} nota={claridad?.total ? `${claridad.pctAlto}% califica 4–5` : "promedio de 1 a 5"} />
        <Kpi titulo="Relevancia" valor={relevancia?.promedio ? relevancia.promedio.toFixed(1) : "—"} nota={relevancia?.total ? `${relevancia.pctAlto}% califica 4–5` : "promedio de 1 a 5"} />
        <Kpi titulo="Interés positivo" valor={interes?.total ? `${interes.pctAlto}%` : "—"} nota="info, conversación o recomendaría" />
        <Kpi titulo="Contactos autorizados" valor={String(autorizados)} nota="dejaron datos y autorizaron" />
      </div>

      <nav className="mt-8 flex gap-1 border-b border-beige-dark">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`?vista=${t.id}`}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium ${
              vista === t.id ? "border-sage text-carbon" : "border-transparent text-carbon-light hover:text-carbon"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {vista === "resumen" ? (
        <div className="mt-6 gap-5 lg:columns-2 2xl:columns-3">
          {/* Criterios de validación (§15) */}
          <section className="mb-5 break-inside-avoid rounded-2xl border border-sage/30 bg-sage/[0.06] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">Criterios de validación</p>
            <ul className="mt-3 space-y-2.5">
              {criterios.map((c) => (
                <li key={c.texto} className="flex items-start gap-3 text-sm">
                  <span
                    className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold ${
                      c.ok === null ? "bg-beige-dark text-carbon-light" : c.ok ? "bg-teal text-white" : "bg-[#B4483C]/80 text-white"
                    }`}
                  >
                    {c.ok === null ? "·" : c.ok ? "✓" : "!"}
                  </span>
                  <span className="flex-1 text-carbon">{c.texto}</span>
                  <span className="shrink-0 tabular-nums text-carbon-light">{c.detalle}</span>
                </li>
              ))}
            </ul>
          </section>

          {resumen.map((x, i) => (
            <section key={x.p.codigo} className="mb-5 break-inside-avoid rounded-2xl border border-beige-dark bg-white p-5">
              <p className="text-xs font-semibold text-sage">P{i + 1}</p>
              <h2 className="mt-1 font-medium leading-snug text-carbon">{x.p.enunciado}</h2>
              {x.tipo === "opciones" && (
                <>
                  <p className="mt-1 text-xs text-carbon-light">
                    {x.total} respuestas
                    {x.promedio !== undefined && ` · promedio ${x.promedio.toFixed(2)}`}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {x.conteos.map((c) => (
                      <li key={c.etiqueta}>
                        <div className="flex justify-between gap-3 text-sm">
                          <span className="text-carbon-light">{c.etiqueta}</span>
                          <span className="shrink-0 tabular-nums text-carbon">
                            {c.n} · {c.pct}%
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-beige">
                          <div className="h-full rounded-full bg-sage" style={{ width: `${c.pct}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                  {x.otros.length > 0 && (
                    <p className="mt-3 text-sm text-carbon-light">
                      <span className="font-medium">Otro:</span> {x.otros.join(" · ")}
                    </p>
                  )}
                </>
              )}
              {x.tipo === "abierta" && (
                <ul className="mt-3 max-h-[28rem] space-y-2 overflow-y-auto">
                  {x.textos.map((t, j) => (
                    <li key={j} className="rounded-lg bg-beige px-3 py-2 text-sm text-carbon">
                      {t.texto}
                      <span className="mt-1 block text-xs text-carbon-light">{fecha(t.fecha)}</span>
                    </li>
                  ))}
                  {!x.textos.length && <li className="text-sm text-carbon-light">Sin respuestas aún.</li>}
                </ul>
              )}
              {x.tipo === "contacto" && (
                <p className="mt-2 text-sm text-carbon-light">
                  {x.total} personas dejaron datos · {autorizados} autorizaron contacto
                </p>
              )}
            </section>
          ))}
        </div>
      ) : !filas.length ? (
        <p className="mt-6 text-carbon-light">Aún no hay respuestas.</p>
      ) : (
        <>
          {/* Escritorio: tabla + detalle */}
          <div className="mt-6 hidden gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(380px,440px)]">
            <div className="overflow-hidden rounded-2xl border border-beige-dark bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-beige-light text-xs uppercase tracking-wide text-carbon-light">
                  <tr>
                    <th className="px-4 py-3 font-medium">#</th>
                    <th className="px-4 py-3 font-medium">Fecha</th>
                    <th className="px-4 py-3 font-medium">Quién</th>
                    <th className="px-4 py-3 font-medium">Perfil</th>
                    <th className="px-4 py-3 text-center font-medium">Clar.</th>
                    <th className="px-4 py-3 text-center font-medium">Relev.</th>
                    <th className="px-4 py-3 font-medium">Interés</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige-dark">
                  {filas.map((f, idx) => {
                    const activa = f.id === seleccionada?.id;
                    const href = `?vista=respuestas&r=${f.id}`;
                    return (
                      <tr key={f.id} className={activa ? "bg-sage/[0.08]" : "hover:bg-beige-light"}>
                        {[
                          <span key="n" className="tabular-nums text-carbon-light">{filas.length - idx}</span>,
                          <span key="f" className="whitespace-nowrap text-carbon-light">{fechaCorta(f.created_at)}</span>,
                          <span key="q" className="font-medium text-carbon">{nombreDe(f)}</span>,
                          <span key="p" className="line-clamp-1 text-carbon-light">{corto(pregunta("p01_perfil"), f)}</span>,
                          <span key="c" className="block text-center tabular-nums">{(f.datos.p05_claridad as string) ?? "—"}</span>,
                          <span key="r" className="block text-center tabular-nums">{(f.datos.p06_relevancia as string) ?? "—"}</span>,
                          <span key="i" className="line-clamp-1 text-carbon-light">{corto(pregunta("p09_interes"), f)}</span>,
                        ].map((celda, ci) => (
                          <td key={ci} className={`p-0 ${ci === 3 || ci === 6 ? "max-w-[14rem]" : ""}`}>
                            <Link href={href} scroll={false} className="block px-4 py-3">
                              {celda}
                            </Link>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {seleccionada && (
              <aside className="sticky top-20 max-h-[calc(100dvh-6rem)] self-start overflow-y-auto rounded-2xl border border-beige-dark bg-white">
                <Detalle f={seleccionada} n={filas.length - filas.indexOf(seleccionada)} preguntas={preguntas} contactoCodigo={contacto?.codigo} encuestaId={id} nombre={nombreDe(seleccionada)} />
              </aside>
            )}
          </div>

          {/* Móvil: acordeón */}
          <div className="mt-5 space-y-3 lg:hidden">
            {filas.map((f, idx) => (
              <details key={f.id} className="group rounded-2xl border border-beige-dark bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-carbon">
                      #{filas.length - idx} · {nombreDe(f)}
                    </p>
                    <p className="text-xs text-carbon-light">
                      {fecha(f.created_at)} · {corto(preguntas[0], f)}
                    </p>
                  </div>
                  <span className="text-sage transition-transform group-open:rotate-180">▾</span>
                </summary>
                <div className="border-t border-beige-dark">
                  <Detalle f={f} n={filas.length - idx} preguntas={preguntas} contactoCodigo={contacto?.codigo} encuestaId={id} nombre={nombreDe(f)} sinEncabezado />
                </div>
              </details>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Detalle({
  f,
  n,
  preguntas,
  contactoCodigo,
  encuestaId,
  nombre,
  sinEncabezado,
}: {
  f: FilaRespuesta;
  n: number;
  preguntas: Pregunta[];
  contactoCodigo?: string;
  encuestaId: string;
  nombre: string;
  sinEncabezado?: boolean;
}) {
  const c = contactoCodigo ? (f.datos[contactoCodigo] as Record<string, string> | undefined) : undefined;
  return (
    <div>
      {!sinEncabezado && (
        <div className="sticky top-0 border-b border-beige-dark bg-white/95 px-5 py-4 backdrop-blur">
          <p className="text-xs text-carbon-light">Respuesta #{n}</p>
          <p className="font-heading text-xl text-carbon">{nombre}</p>
          <p className="text-xs text-carbon-light">{fecha(f.created_at)}</p>
        </div>
      )}
      <dl className="space-y-4 p-5 text-sm">
        {preguntas
          .filter((p) => p.tipo !== "contacto")
          .map((p, i) => (
            <div key={p.codigo}>
              <dt className="text-xs leading-snug text-carbon-light">
                P{i + 1}. {p.enunciado}
              </dt>
              <dd className="mt-1 text-carbon">{textoRespuesta(p, f.datos) || "—"}</dd>
            </div>
          ))}
        {c && (
          <div className="rounded-xl bg-beige p-3">
            <dt className="text-xs font-medium text-carbon-light">Contacto</dt>
            <dd className="mt-1 space-y-0.5 text-carbon">
              {Object.entries(c).map(([k, v]) => (
                <p key={k}>
                  <span className="text-carbon-light capitalize">{k}:</span> {v}
                </p>
              ))}
              <p className="pt-1 text-xs text-carbon-light">{f.autoriza_contacto ? "✓ Autorizó contacto" : "Sin autorización de contacto"}</p>
            </dd>
          </div>
        )}
        <form action={borrarRespuesta} className="border-t border-beige-dark pt-4">
          <input type="hidden" name="id" value={f.id} />
          <input type="hidden" name="encuesta_id" value={encuestaId} />
          <button className="text-xs text-[#8F3A30] underline underline-offset-2">Eliminar esta respuesta (p. ej. de prueba)</button>
        </form>
      </dl>
    </div>
  );
}

function Kpi({ titulo, valor, nota }: { titulo: string; valor: string; nota: string }) {
  return (
    <div className="rounded-2xl border border-beige-dark bg-white p-5">
      <p className="text-xs text-carbon-light">{titulo}</p>
      <p className="mt-1 font-heading text-4xl text-carbon tabular-nums">{valor}</p>
      <p className="mt-1 text-xs leading-snug text-carbon-light">{nota}</p>
    </div>
  );
}
