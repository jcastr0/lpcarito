// Informe de análisis de la validación (tabulación de respuestas abiertas). Solo datos agregados y
// extractos anonimizados: NUNCA nombres, correos ni teléfonos. Diseño con los colores del logo.
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Analisis, FilaAnalisis } from "@/lib/lp/tipos";
import BotonImprimir from "./BotonImprimir";

const CSS = `
.ej {
  --tq: #4CA7C0; --tq-d: #23728A; --tq-c: #E6F4F8; --tq-m: #A9D8E5;
  --pu: #A169A2; --pu-d: #7A467C; --pu-c: #F5ECF5;
  --am: #B9792E;
  --ink: #1D1D1D; --ink-2: #3E4148; --gris: #6C717B; --linea: #E3E1E6; --hueso: #FAF8FA;
  --serif: var(--font-newsreader), Georgia, serif; --sans: var(--font-public-sans), Arial, sans-serif;
  font-family: var(--sans); color: var(--ink); background: #fff; -webkit-font-smoothing: antialiased; min-height: 100dvh;
}
.ej *, .ej *::before, .ej *::after { box-sizing: border-box; }
.ej .barra { position: sticky; top: 0; z-index: 10; background: rgba(255,255,255,.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--linea); }
.ej .barra > div { max-width: 860px; margin: 0 auto; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.ej .barra a { font-size: 13px; color: var(--pu-d); text-decoration: none; }
.ej .barra a:hover { text-decoration: underline; }
.ej .barra button { font: 600 13px var(--sans); color: #fff; background: var(--tq-d); border: 0; border-radius: 8px; padding: 9px 14px; cursor: pointer; }
.ej .hoja { max-width: 860px; margin: 0 auto; padding: 24px 16px 40px; }
.ej .membrete { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; padding-bottom: 10px; margin-bottom: 18px; border-bottom: 1px solid var(--linea); position: relative; }
.ej .membrete::after { content: ""; position: absolute; left: 0; bottom: -1px; width: 90px; height: 2px; background: linear-gradient(90deg, var(--tq), var(--pu)); }
.ej .membrete img { height: 46px; width: auto; }
.ej .doc { text-align: right; font-size: 11px; line-height: 1.45; color: var(--gris); }
.ej .doc b { color: var(--ink); font-weight: 600; }
.ej .eyebrow { font-size: 11.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--pu-d); margin: 4px 0 6px; }
.ej h1 { font-family: var(--serif); font-weight: 400; font-size: 34px; line-height: 1.1; margin: 0 0 4px; letter-spacing: -.01em; }
.ej .fecha { font-size: 13px; color: var(--gris); margin: 0 0 18px; }
.ej p { font-size: 13.6px; line-height: 1.6; color: var(--ink-2); margin: 0 0 10px; max-width: 72ch; }
.ej .lead { display: grid; grid-template-columns: auto 1fr; gap: 22px; align-items: center; background: linear-gradient(120deg, var(--tq-c), var(--pu-c)); border-radius: 10px; padding: 18px 22px; margin: 6px 0 20px; }
.ej .lead .n { font-family: var(--serif); font-size: 52px; line-height: .9; color: var(--tq-d); white-space: nowrap; }
.ej .lead .n small { font-size: 22px; color: var(--gris); }
.ej .lead p { margin: 0; max-width: none; font-family: var(--serif); font-size: 17.5px; line-height: 1.45; color: var(--ink); }
.ej .sec { margin-top: 26px; }
.ej .sec-h { display: flex; align-items: baseline; gap: 12px; margin: 0 0 10px; }
.ej .sec-h .n { font-family: var(--serif); font-size: 30px; line-height: 1; color: var(--pu); min-width: 22px; }
.ej .sec-h h2 { font-family: var(--serif); font-weight: 400; font-size: 24px; line-height: 1.15; margin: 0; color: var(--ink); }
.ej .q-h { display: flex; align-items: baseline; gap: 10px; margin: 20px 0 6px; }
.ej .q-h .k { flex: none; font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #fff; background: var(--tq-d); border-radius: 3px; padding: 2px 7px; }
.ej .q-h h3 { font-family: var(--serif); font-weight: 500; font-size: 18px; margin: 0; color: var(--ink); }
.ej .kpis { display: grid; grid-template-columns: 1.1fr 1fr 1.3fr; gap: 12px; margin: 8px 0 12px; }
.ej .kpi { border: 1px solid var(--linea); border-radius: 8px; padding: 12px 14px; }
.ej .kpi .v { font-family: var(--serif); font-size: 32px; line-height: 1; color: var(--tq-d); }
.ej .kpi .l { display: block; font-size: 12px; color: var(--ink-2); margin-top: 4px; line-height: 1.4; }
.ej .meta { position: relative; height: 10px; border-radius: 5px; background: var(--hueso); margin: 10px 0 2px; }
.ej .meta i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 5px; background: var(--tq); }
.ej .meta b { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--ink); }
.ej .meta-l { position: relative; height: 14px; font-size: 10.5px; color: var(--gris); }
.ej .meta-l span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
.ej .stk { display: flex; height: 26px; border-radius: 5px; overflow: hidden; margin: 6px 0 4px; gap: 2px; }
.ej .stk i { display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 11.5px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; }
.ej .ley { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 11.5px; color: var(--ink-2); margin: 4px 0 8px; }
.ej .ley span { display: inline-flex; align-items: center; gap: 6px; }
.ej .ley i { width: 11px; height: 11px; border-radius: 2px; display: inline-block; }
.ej .nota { border-left: 3px solid var(--pu); background: var(--pu-c); border-radius: 0 6px 6px 0; padding: 10px 14px; font-size: 13.2px; line-height: 1.55; color: var(--ink); margin: 10px 0; }
.ej .tw { overflow-x: auto; }
.ej table.t { width: 100%; border-collapse: collapse; font-size: 12.8px; margin: 4px 0 8px; }
.ej table.t th { text-align: left; font-size: 10.5px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--gris); border-bottom: 1.5px solid var(--ink); padding: 5px 8px; }
.ej table.t td { border-bottom: 1px solid var(--linea); padding: 6px 8px; vertical-align: middle; line-height: 1.4; color: var(--ink); }
.ej table.t td.n, .ej table.t th.n { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.ej .bar { display: flex; align-items: center; gap: 8px; }
.ej .bar .tr { flex: 1; height: 9px; background: var(--hueso); border-radius: 5px; overflow: hidden; }
.ej .bar .tr i { display: block; height: 100%; border-radius: 5px; background: var(--c, var(--tq)); }
.ej .bar b { min-width: 20px; text-align: right; font-size: 12.5px; font-variant-numeric: tabular-nums; }
.ej .ch { display: flex; flex-wrap: wrap; gap: 3px; }
.ej .ch span { display: inline-block; min-width: 19px; text-align: center; font-size: 10px; font-weight: 600; color: var(--ink-2); background: var(--hueso); border: 1px solid var(--linea); border-radius: 9px; padding: 0 5px; line-height: 15px; font-variant-numeric: tabular-nums; }
.ej tr.pend td:first-child { color: var(--pu-d); font-weight: 600; }
.ej tr.nada td:first-child { color: var(--gris); }
.ej .sug { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 14px; margin: 6px 0 10px; }
.ej .sug > div { display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: start; border-bottom: 1px solid var(--linea); padding: 6px 0; font-size: 12.8px; line-height: 1.45; }
.ej .quotes { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 8px 0; }
.ej .qc { border: 1px solid var(--linea); border-radius: 8px; padding: 12px 14px; }
.ej .qc .tg { display: inline-block; font-size: 10px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--tq-d); background: var(--tq-c); border-radius: 3px; padding: 1px 7px; margin-bottom: 6px; }
.ej .qc blockquote { margin: 0 0 8px; font-family: var(--serif); font-style: italic; font-size: 15px; line-height: 1.45; color: var(--ink); }
.ej .qc .pq { font-size: 12.3px; line-height: 1.5; color: var(--ink-2); border-top: 1px dashed var(--linea); padding-top: 6px; }
.ej .dec { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 8px 0 14px; }
.ej .dec > div { border: 1px solid var(--linea); border-top: 4px solid var(--c); border-radius: 0 0 8px 8px; padding: 10px 13px; }
.ej .dec h4 { margin: 0 0 6px; font-size: 11.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--c); }
.ej .dec ul { list-style: none; padding: 0; margin: 0; }
.ej .dec li { padding: 6px 0; border-top: 1px solid var(--linea); font-size: 12.8px; line-height: 1.4; color: var(--ink); }
.ej .dec li:first-child { border-top: 0; }
.ej .dec li small { display: block; font-size: 11.3px; color: var(--gris); margin-top: 2px; }
.ej .preg { list-style: none; padding: 0; margin: 6px 0 12px; counter-reset: q; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ej .preg li { counter-increment: q; display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; background: var(--hueso); border-radius: 8px; padding: 12px; font-family: var(--serif); font-size: 15px; line-height: 1.4; color: var(--ink); }
.ej .preg li::before { content: counter(q); width: 28px; height: 28px; border-radius: 50%; background: var(--pu); color: #fff; font-family: var(--sans); font-weight: 700; font-size: 13px; display: grid; place-items: center; }
.ej .cierre { font-size: 12.8px; color: var(--ink-2); border-top: 1px solid var(--linea); padding-top: 10px; margin-top: 10px; }
.ej .vacio { border: 1px dashed var(--linea); border-radius: 8px; padding: 18px; text-align: center; color: var(--gris); font-size: 13px; }
@media (max-width: 640px) {
  .ej .kpis, .ej .sug, .ej .quotes, .ej .dec, .ej .preg { grid-template-columns: 1fr; }
  .ej .lead { grid-template-columns: 1fr; }
  .ej h1 { font-size: 28px; }
}
@media print {
  .ej .barra { display: none; }
  .ej .hoja { max-width: none; padding: 0; }
  .ej .blq, .ej .qc, .ej .dec > div, .ej .preg li, .ej .lead, .ej .kpis, .ej table.t tr, .ej .sug > div { break-inside: avoid; }
  .ej .q-h, .ej .sec-h { break-after: avoid; }
  .ej .tw { overflow: visible; }
}
`;

const COLORES_PERFIL = ["var(--pu)", "var(--tq)", "var(--tq-d)", "#B9B5BE", "var(--am)", "var(--pu-d)"];

export type DatosAnalisis = {
  marca: string;
  logo?: string;
  titulo: string;
  analisis: Analisis;
  diligenciaron: number;
  validas: number;
  meta: number;
  porDia: { dia: string; n: number }[];
  sectores: { etiqueta: string; n: number }[];
  destacados: { tema: string; extracto: string; explicacion: string }[];
};

const fechaLarga = (d?: string) =>
  d ? new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }) : "";
const diaCorto = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "short" });
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const conVar = (c: string): CSSProperties => ({ "--c": c }) as CSSProperties;

function Ch({ l }: { l: (number | string)[] }) {
  return (
    <div className="ch">
      {l.map((x) => (
        <span key={x}>{x}</span>
      ))}
    </div>
  );
}

function Bar({ n, total, c }: { n: number; total: number; c: string }) {
  return (
    <div className="bar">
      <div className="tr">
        <i style={{ width: `${pct(n, total)}%`, ...conVar(c) }} />
      </div>
      <b>{n}</b>
    </div>
  );
}

function Tabla({ encabezado, filas, total }: { encabezado: string; filas: FilaAnalisis[]; total: number }) {
  return (
    <div className="tw">
      <table className="t">
        <colgroup>
          <col style={{ width: "40%" }} />
          <col style={{ width: "22%" }} />
          <col style={{ width: "38%" }} />
        </colgroup>
        <thead>
          <tr>
            <th>{encabezado}</th>
            <th>Personas</th>
            <th>Respuestas</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.tema} className={f.tipo ?? ""}>
              <td>{f.tema}</td>
              <td>
                <Bar n={f.n} total={total} c={f.tipo === "pend" ? "var(--pu)" : f.tipo === "nada" ? "#C9C6CE" : "var(--tq)"} />
              </td>
              <td>
                <Ch l={f.ids} />
                {f.nota && <div style={{ fontSize: 11, color: "var(--gris)", marginTop: 2 }}>{f.nota}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AnalisisValidacion({ d, volver, fuentes }: { d: DatosAnalisis; volver?: { href: string; texto: string }; fuentes?: string }) {
  const a = d.analisis;
  const total = d.validas;
  const fecha = fechaLarga(a.fecha);
  const emprendedoras = d.sectores[0];
  let n = 0;
  const num = () => ++n;

  return (
    <div className={`ej ${fuentes ?? ""}`}>
      <style>{CSS}</style>
      <div className="barra">
        <div>
          {volver ? <Link href={volver.href}>← {volver.texto}</Link> : <span />}
          <BotonImprimir />
        </div>
      </div>
      <div className="hoja">
        <div className="membrete">
          {d.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.logo} alt={d.marca} />
          ) : (
            <b>{d.marca}</b>
          )}
          <div className="doc">
            <b>Análisis de la validación</b>
            <br />
            {fecha}
          </div>
        </div>

        <main>
          <div className="eyebrow">{d.marca}</div>
          <h1>Análisis de la validación</h1>
          <p className="fecha">{d.titulo}</p>

          {a.resumen && (
            <div className="lead">
              <span className="n">
                {a.resumen.n}
                <small> de {a.resumen.de}</small>
              </span>
              <p>{a.resumen.texto}</p>
            </div>
          )}

          {/* Participación (datos en vivo) */}
          <section className="sec">
            <div className="blq">
              <div className="sec-h">
                <span className="n">{num()}</span>
                <h2>Participación</h2>
              </div>
              <p>
                Diligenciaron el formulario {d.diligenciaron} personas y {d.validas === d.diligenciaron ? `las ${d.validas}` : d.validas} respuestas son
                válidas{d.validas >= d.meta ? `, por encima de la meta de ${d.meta}` : `; la meta es ${d.meta}`}.
              </p>
              <div className="kpis">
                <div className="kpi">
                  <span className="v">{d.validas}</span>
                  <span className="l">respuestas válidas</span>
                  <div className="meta">
                    <i style={{ width: `${Math.min(100, pct(d.validas, Math.max(d.validas, d.meta)))}%` }} />
                    <b style={{ left: `${pct(d.meta, Math.max(d.validas, d.meta))}%` }} />
                  </div>
                  <div className="meta-l">
                    <span style={{ left: `${pct(d.meta, Math.max(d.validas, d.meta))}%` }}>Meta: {d.meta}</span>
                  </div>
                </div>
                <div className="kpi">
                  <span className="v">{d.porDia.length <= 3 ? d.porDia.map((x) => x.n).join(" + ") : d.porDia.length}</span>
                  <span className="l">
                    {d.porDia.length <= 3 ? `respuestas el ${d.porDia.map((x) => diaCorto(x.dia)).join(" y el ")}` : "días con respuestas"}
                  </span>
                  {d.porDia.length > 0 && d.porDia.length <= 3 && (
                    <div className="stk" style={{ height: 10, margin: "10px 0 0" }}>
                      {d.porDia.map((x, i) => (
                        <i key={x.dia} style={{ width: `${pct(x.n, d.validas)}%`, background: i === d.porDia.length - 1 ? "var(--tq)" : "var(--tq-m)" }} />
                      ))}
                    </div>
                  )}
                </div>
                {emprendedoras && (
                  <div className="kpi">
                    <span className="v" style={{ color: "var(--pu-d)" }}>
                      {pct(emprendedoras.n, total)} %
                    </span>
                    <span className="l">
                      respondió como {emprendedoras.etiqueta.toLowerCase()}: {emprendedoras.n} de {total}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {d.sectores.length > 0 && (
              <div className="blq">
                <div className="stk" role="img" aria-label="Perfil de quienes respondieron">
                  {d.sectores.map((s, i) => (
                    <i key={s.etiqueta} style={{ width: `${pct(s.n, total)}%`, background: COLORES_PERFIL[i % COLORES_PERFIL.length] }}>
                      {pct(s.n, total) >= 45 ? `${s.etiqueta}: ${s.n}` : pct(s.n, total) >= 4 ? s.n : ""}
                    </i>
                  ))}
                </div>
                <div className="ley">
                  {d.sectores.map((s, i) => (
                    <span key={s.etiqueta}>
                      <i style={{ background: COLORES_PERFIL[i % COLORES_PERFIL.length] }} />
                      {s.etiqueta}: {s.n} ({pct(s.n, total)} %)
                    </span>
                  ))}
                </div>
                {a.notaPerfil && <div className="nota">{a.notaPerfil}</div>}
              </div>
            )}
          </section>

          {a.porPregunta && a.porPregunta.length > 0 && (
            <section className="sec">
              <div className="blq">
                <div className="sec-h">
                  <span className="n">{num()}</span>
                  <h2>Patrones por pregunta</h2>
                </div>
                <p>
                  Cada respuesta se clasificó en uno o varios temas, así que una persona puede aparecer en más de una fila. Los números de la última
                  columna identifican la respuesta en el panel (orden de llegada). Las barras están sobre las {total} personas.
                </p>
              </div>
              {a.porPregunta.map((q, i) => (
                <div className="blq" key={q.titulo}>
                  <div className="q-h">
                    <span className="k">Pregunta {i + 1}</span>
                    <h3>{q.titulo}</h3>
                  </div>
                  {q.nota && <p>{q.nota}</p>}
                  <Tabla encabezado={q.encabezado} filas={q.filas} total={total} />
                </div>
              ))}
            </section>
          )}

          {(a.recurrentes?.length || a.sugerencias?.length) && (
            <section className="sec">
              <div className="blq">
                <div className="sec-h">
                  <span className="n">{num()}</span>
                  <h2>Temas recurrentes y sugerencias individuales</h2>
                </div>
                <p>
                  Un tema es recurrente cuando aparece en varias personas, sumando todas sus respuestas. Las sugerencias individuales vienen de una sola
                  persona, pero traen una idea concreta que vale la pena considerar.
                </p>
                {a.recurrentes && a.recurrentes.length > 0 && (
                  <>
                    <div className="tw">
                      <table className="t">
                        <colgroup>
                          <col style={{ width: "36%" }} />
                          <col style={{ width: "22%" }} />
                          <col style={{ width: "8%" }} />
                          <col style={{ width: "34%" }} />
                        </colgroup>
                        <thead>
                          <tr>
                            <th>Tema recurrente</th>
                            <th>Personas</th>
                            <th className="n">% de {total}</th>
                            <th>Respuestas</th>
                          </tr>
                        </thead>
                        <tbody>
                          {a.recurrentes.map((t) => (
                            <tr key={t.tema}>
                              <td>
                                <b style={{ fontWeight: 600 }}>{t.tema}</b>
                              </td>
                              <td>
                                <Bar n={t.n} total={total} c={t.tipo === "valoran" ? "var(--tq)" : "var(--pu)"} />
                              </td>
                              <td className="n">{pct(t.n, total)} %</td>
                              <td>
                                <Ch l={t.ids} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="ley">
                      <span>
                        <i style={{ background: "var(--tq)" }} />
                        Lo que valoran
                      </span>
                      <span>
                        <i style={{ background: "var(--pu)" }} />
                        Lo que piden o necesitan
                      </span>
                    </div>
                  </>
                )}
              </div>
              {a.sugerencias && a.sugerencias.length > 0 && (
                <div className="blq">
                  <div className="q-h">
                    <span className="k" style={{ background: "var(--pu-d)" }}>
                      Sugerencias
                    </span>
                    <h3>Sugerencias individuales</h3>
                  </div>
                  <div className="sug">
                    {a.sugerencias.map((s) => (
                      <div key={s.texto}>
                        <span>{s.texto}</span>
                        <Ch l={[s.ids]} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Destacadas (en vivo, desde el panel) */}
          <section className="sec">
            <div className="blq">
              <div className="sec-h">
                <span className="n">{num()}</span>
                <h2>Respuestas destacadas</h2>
              </div>
              <p>
                Aportes que validan o ajustan la propuesta. Los extractos son textuales y no incluyen nombres, marcas ni datos que identifiquen a la
                persona. Se editan en el panel, pestaña «Destacadas», y aparecen también en la diapositiva 4.
              </p>
            </div>
            {d.destacados.length ? (
              <div className="quotes">
                {d.destacados.map((x) => (
                  <div className="qc" key={x.extracto}>
                    <span className="tg">{x.tema}</span>
                    <blockquote>“{x.extracto}”</blockquote>
                    {x.explicacion && <div className="pq">{x.explicacion}</div>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="vacio">Aún no se han seleccionado respuestas destacadas.</div>
            )}
          </section>

          {(a.decisiones || a.preguntasGuia?.length) && (
            <section className="sec">
              <div className="blq">
                <div className="sec-h">
                  <span className="n">{num()}</span>
                  <h2>Evidencia para la propuesta final</h2>
                </div>
                <p>
                  La propuesta final la redacta la emprendedora personalmente, sin inteligencia artificial. Esta sección no la escribe: ordena lo que
                  dicen las respuestas para decidir qué conservar, qué ajustar y qué incorporar.
                </p>
                {a.decisiones && (
                  <div className="dec">
                    {(
                      [
                        ["Conservar", "var(--tq-d)", a.decisiones.conservar],
                        ["Ajustar", "var(--am)", a.decisiones.ajustar],
                        ["Incorporar", "var(--pu-d)", a.decisiones.incorporar],
                      ] as const
                    ).map(([h, c, items]) => (
                      <div key={h} style={conVar(c)}>
                        <h4>{h}</h4>
                        <ul>
                          {items.map((it) => (
                            <li key={it.a}>
                              {it.a}
                              <small>{it.e}</small>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {a.preguntasGuia && a.preguntasGuia.length > 0 && (
                <div className="blq">
                  <div className="q-h">
                    <span className="k" style={{ background: "var(--pu-d)" }}>
                      Para redactar
                    </span>
                    <h3>Preguntas guía para la propuesta final</h3>
                  </div>
                  <ol className="preg">
                    {a.preguntasGuia.map((q) => (
                      <li key={q}>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="cierre">
                    La propuesta final se pega en la pestaña <b>Propuesta final</b> del panel junto con los aportes que motivaron los cambios, y aparece en
                    la diapositiva 5, «Validación y proclamación de la propuesta de valor».
                  </p>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
