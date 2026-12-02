// Genera el análisis de una encuesta en Markdown a partir de la base (contenido.analisis + respuestas + destacados).
// Uso: node scripts/lp-analisis-md.mjs <codigo-encuesta> <archivo-salida.md>
// Nunca incluye datos de contacto: solo conteos, perfiles agregados y extractos anonimizados.
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

for (const l of fs.readFileSync(".env.local", "utf8").split("\n")) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
}
const [codigo = "validacion-ej-2026", salida = "doc/analisis_validacion_emprendiendo_juntas.md"] = process.argv.slice(2);
const s = createClient(process.env.STORAGE_CARITO_SUPABASE_URL, process.env.STORAGE_CARITO_SUPABASE_SERVICE_ROLE_KEY);

const { data: e } = await s.from("lp02").select("id,contenido").eq("codigo", codigo).single();
const a = e.contenido.analisis;
if (!a) throw new Error("La encuesta no tiene análisis");
const { data: filas } = await s.from("lp04").select("created_at,datos,valida").eq("encuesta_id", e.id).order("created_at");
const { data: preguntas } = await s.from("lp03").select("codigo,tipo,config").eq("encuesta_id", e.id);
const { data: dest } = await s.from("lp05").select("pregunta_codigo,extracto,explicacion,orden").eq("encuesta_id", e.id).order("orden");

const validas = filas.filter((f) => f.valida);
const total = validas.length;
const pct = (n) => `${Math.round((n / total) * 100)} %`;
const fecha = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
const contacto = preguntas.find((p) => p.tipo === "contacto");
const perfil = contacto?.config.campos?.find((c) => c.tipo === "opciones");
const sectores = (perfil?.opciones ?? [])
  .map((o) => ({ o, n: validas.filter((f) => f.datos[contacto.codigo]?.[perfil.clave] === o).length }))
  .filter((x) => x.n)
  .sort((x, y) => y.n - x.n);
const dias = {};
for (const f of validas) {
  const d = new Date(f.created_at).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
  dias[d] = (dias[d] ?? 0) + 1;
}
const tema = (c) => preguntas.find((p) => p.codigo === c)?.config.tema ?? "";
const fila = (cols) => `| ${cols.join(" | ")} |`;

const md = [];
md.push(`# Análisis de la validación — ${e.contenido.marca}`, "", fecha(a.fecha), "");
if (a.resumen) md.push(`${a.resumen.n} de ${a.resumen.de} ${a.resumen.texto}`, "");
md.push("## Participación", "");
md.push(
  `Diligenciaron el formulario ${filas.length} personas y ${total === filas.length ? `las ${total}` : total} respuestas son válidas, por encima de la meta de 20. ` +
    `Llegaron ${Object.entries(dias).map(([d, n]) => `${n} el ${fecha(d).replace(/ de \d{4}$/, "")}`).join(" y ")} de 2026.`,
  "",
);
md.push(fila(["Perfil", "Personas", "%"]), fila(["---", "---", "---"]), ...sectores.map((x) => fila([x.o, x.n, pct(x.n)])), "");
if (a.notaPerfil) md.push(a.notaPerfil, "");
md.push("## Patrones por pregunta", "");
md.push("Cada respuesta se clasificó en uno o varios temas, así que una persona puede aparecer en más de una fila. Los números de la última columna identifican la respuesta en el panel (orden de llegada).", "");
a.porPregunta.forEach((q, i) => {
  md.push(`### ${i + 1}. ${q.titulo}`, "");
  if (q.nota) md.push(q.nota, "");
  md.push(fila([q.encabezado, "Personas", "Respuestas"]), fila(["---", "---", "---"]));
  for (const f of q.filas) md.push(fila([f.tema, f.n, f.ids.join(", ") + (f.nota ? ` (${f.nota.toLowerCase()})` : "")]));
  md.push("");
});
md.push("## Temas recurrentes y sugerencias individuales", "");
md.push("Un tema es recurrente cuando aparece en varias personas, sumando todas sus respuestas. Las sugerencias individuales vienen de una sola persona, pero traen una idea concreta que vale la pena considerar.", "");
md.push(fila(["Tema recurrente", "Personas", `% de ${total}`, "Respuestas"]), fila(["---", "---", "---", "---"]));
for (const r of a.recurrentes) md.push(fila([r.tema, r.n, pct(r.n), r.ids.join(", ")]));
md.push("", fila(["Sugerencia individual", "Respuesta"]), fila(["---", "---"]));
for (const x of a.sugerencias) md.push(fila([x.texto, x.ids]));
md.push("", "## Respuestas destacadas", "");
md.push("Aportes que validan o ajustan la propuesta. Los extractos son textuales y no incluyen nombres, marcas ni datos que identifiquen a la persona. También aparecen en la diapositiva 4 del informe y se editan en el panel.", "");
md.push(fila(["Tema", "Extracto", "Por qué aporta"]), fila(["---", "---", "---"]));
for (const d of dest) md.push(fila([tema(d.pregunta_codigo), `“${d.extracto}”`, d.explicacion]));
md.push("", "## Evidencia para la propuesta final", "");
md.push("La propuesta final la redacta la emprendedora personalmente, sin inteligencia artificial. Esta sección no la escribe: ordena lo que dicen las respuestas para decidir qué conservar, qué ajustar y qué incorporar.", "");
md.push(fila(["Decisión", "Qué dicen las respuestas", "Evidencia"]), fila(["---", "---", "---"]));
for (const [k, l] of [["Conservar", a.decisiones.conservar], ["Ajustar", a.decisiones.ajustar], ["Incorporar", a.decisiones.incorporar]])
  for (const it of l) md.push(fila([k, it.a, it.e]));
md.push("", "Preguntas guía para redactar la propuesta final:", "", ...a.preguntasGuia.map((q, i) => `${i + 1}. ${q}`), "");
md.push("La propuesta final se pega en la pestaña **Propuesta final** del panel junto con los aportes que motivaron los cambios, y aparece en la diapositiva 5, «Validación y proclamación de la propuesta de valor».", "");

fs.writeFileSync(salida, md.join("\n"));
console.log(`${salida} · ${total} válidas de ${filas.length}`);
