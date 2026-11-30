import Link from "next/link";
import { notFound } from "next/navigation";
import { db, encuestaPorId, preguntasDe } from "@/lib/lp/db";
import { resumir, textoRespuesta, type FilaRespuesta } from "@/lib/lp/resumen";
import { borrarRespuesta, cambiarEstado } from "../../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ vista?: string }> };

const fecha = (s: string) =>
  new Date(s).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" });

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { vista = "resumen" } = await searchParams;
  const encuesta = await encuestaPorId(id);
  if (!encuesta) notFound();

  const [preguntas, { data }] = await Promise.all([
    preguntasDe(id),
    db().from("lp04").select("id, created_at, datos, autoriza_contacto").eq("encuesta_id", id).order("created_at", { ascending: false }),
  ]);
  const filas = (data ?? []) as FilaRespuesta[];
  const resumen = resumir(preguntas, filas);
  const porCodigo = Object.fromEntries(resumen.map((r) => [r.p.codigo, r]));
  const indicador = (codigo: string) => {
    const r = porCodigo[codigo];
    return r && r.tipo === "opciones" ? r : null;
  };
  const claridad = indicador("p05_claridad");
  const relevancia = indicador("p06_relevancia");
  const interes = indicador("p09_interes");
  const contacto = preguntas.find((p) => p.tipo === "contacto");

  const tabs = [
    { id: "resumen", label: "Resumen" },
    { id: "respuestas", label: `Respuestas (${filas.length})` },
  ];

  return (
    <div>
      <Link href="/admin" className="text-sm text-sage-dark">
        ← Encuestas
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <h1 className="font-heading text-2xl leading-tight text-carbon">{encuesta.titulo}</h1>
        <div className="flex flex-wrap gap-2">
          <form action={cambiarEstado}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="estado" value={encuesta.estado === "abierta" ? "cerrada" : "abierta"} />
            <button className="btn-secundario !min-h-10 text-sm">
              {encuesta.estado === "abierta" ? "Cerrar encuesta" : "Abrir encuesta"}
            </button>
          </form>
          <a href={`/admin/encuestas/${id}/csv`} className="btn-primario !min-h-10 text-sm">
            Descargar CSV
          </a>
        </div>
      </div>

      {/* Indicadores clave (§14–15) */}
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi titulo="Respuestas" valor={String(filas.length)} nota="Meta: 20" />
        <Kpi titulo="Claridad" valor={claridad?.promedio ? claridad.promedio.toFixed(1) : "—"} nota={claridad?.total ? `${claridad.pctAlto}% califica 4–5` : "promedio 1–5"} />
        <Kpi titulo="Relevancia" valor={relevancia?.promedio ? relevancia.promedio.toFixed(1) : "—"} nota={relevancia?.total ? `${relevancia.pctAlto}% califica 4–5` : "promedio 1–5"} />
        <Kpi titulo="Interés positivo" valor={interes?.total ? `${interes.pctAlto}%` : "—"} nota="info, conversación o recomendaría" />
      </div>

      <nav className="mt-6 flex gap-1 border-b border-beige-dark">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`?vista=${t.id}`}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
              vista === t.id ? "border-sage text-carbon" : "border-transparent text-carbon-light"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {vista === "resumen" ? (
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
          {resumen.map((r, i) => (
            <section key={r.p.codigo} className="rounded-2xl border border-beige-dark bg-white p-4 sm:p-5">
              <p className="text-xs font-semibold text-sage">P{i + 1}</p>
              <h2 className="mt-1 font-medium leading-snug text-carbon">{r.p.enunciado}</h2>
              {r.tipo === "opciones" && (
                <>
                  <p className="mt-1 text-xs text-carbon-light">
                    {r.total} respuestas
                    {r.promedio !== undefined && ` · promedio ${r.promedio.toFixed(2)}`}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {r.conteos.map((c) => (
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
                  {r.otros.length > 0 && (
                    <p className="mt-3 text-sm text-carbon-light">
                      <span className="font-medium">Otro:</span> {r.otros.join(" · ")}
                    </p>
                  )}
                </>
              )}
              {r.tipo === "abierta" && (
                <ul className="mt-3 space-y-2">
                  {r.textos.map((t, j) => (
                    <li key={j} className="rounded-lg bg-beige px-3 py-2 text-sm text-carbon">
                      {t.texto}
                      <span className="mt-1 block text-xs text-carbon-light">{fecha(t.fecha)}</span>
                    </li>
                  ))}
                  {!r.textos.length && <li className="text-sm text-carbon-light">Sin respuestas aún.</li>}
                </ul>
              )}
              {r.tipo === "contacto" && (
                <p className="mt-2 text-sm text-carbon-light">
                  {r.total} personas dejaron datos · {filas.filter((f) => f.autoriza_contacto).length} autorizaron contacto
                </p>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {filas.map((f, idx) => {
            const c = contacto ? (f.datos[contacto.codigo] as Record<string, string> | undefined) : undefined;
            return (
              <details key={f.id} className="group rounded-2xl border border-beige-dark bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-carbon">
                      #{filas.length - idx} · {c?.nombre || c?.organizacion || "Anónima"}
                    </p>
                    <p className="text-xs text-carbon-light">
                      {fecha(f.created_at)} · {textoRespuesta(preguntas[0], f.datos) || "—"}
                    </p>
                  </div>
                  <span className="text-sage transition-transform group-open:rotate-180">▾</span>
                </summary>
                <dl className="space-y-3 border-t border-beige-dark p-4 text-sm">
                  {preguntas
                    .filter((p) => p.tipo !== "contacto")
                    .map((p, i) => (
                      <div key={p.codigo}>
                        <dt className="text-xs text-carbon-light">
                          P{i + 1}. {p.enunciado}
                        </dt>
                        <dd className="mt-0.5 text-carbon">{textoRespuesta(p, f.datos) || "—"}</dd>
                      </div>
                    ))}
                  {c && (
                    <div>
                      <dt className="text-xs text-carbon-light">Contacto</dt>
                      <dd className="mt-0.5 text-carbon">
                        {Object.values(c).join(" · ")}
                        <span className="ml-2 text-xs text-carbon-light">
                          ({f.autoriza_contacto ? "autorizó contacto" : "sin autorización"})
                        </span>
                      </dd>
                    </div>
                  )}
                  <form action={borrarRespuesta} className="pt-2">
                    <input type="hidden" name="id" value={f.id} />
                    <input type="hidden" name="encuesta_id" value={id} />
                    <button className="text-xs text-[#8F3A30] underline underline-offset-2">Eliminar esta respuesta (p. ej. de prueba)</button>
                  </form>
                </dl>
              </details>
            );
          })}
          {!filas.length && <p className="text-carbon-light">Aún no hay respuestas.</p>}
        </div>
      )}
    </div>
  );
}

function Kpi({ titulo, valor, nota }: { titulo: string; valor: string; nota: string }) {
  return (
    <div className="rounded-2xl border border-beige-dark bg-white p-4">
      <p className="text-xs text-carbon-light">{titulo}</p>
      <p className="mt-1 font-heading text-3xl text-carbon tabular-nums">{valor}</p>
      <p className="mt-1 text-xs leading-snug text-carbon-light">{nota}</p>
    </div>
  );
}
