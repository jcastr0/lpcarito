// Ejecuta el esquema lp (idempotente) y siembra la encuesta de validación si no existe.
// Uso: npm run lp:migrar
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";
import pg from "pg";
import { encuesta } from "../db/lp/encuesta-validacion-ej.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(raiz, ".env.local"), quiet: true });

const url = process.env.STORAGE_CARITO_POSTGRES_URL_NON_POOLING;
if (!url) throw new Error("Falta STORAGE_CARITO_POSTGRES_URL_NON_POOLING en .env.local");

const cliente = new pg.Client({
  connectionString: url.replace(/[?&]sslmode=[^&]*/g, ""),
  ssl: { rejectUnauthorized: false },
});
await cliente.connect();

try {
  await cliente.query("begin");
  const sqls = readdirSync(path.join(raiz, "db/lp")).filter((f) => f.endsWith(".sql")).sort();
  for (const f of sqls) {
    await cliente.query(readFileSync(path.join(raiz, "db/lp", f), "utf8"));
    console.log(`SQL aplicado: ${f}`);
  }

  const existe = await cliente.query("select id from public.lp02 where codigo = $1", [encuesta.codigo]);
  if (existe.rowCount) {
    console.log(`Encuesta "${encuesta.codigo}" ya existe; no se vuelve a sembrar.`);
  } else {
    const { rows } = await cliente.query(
      `insert into public.lp02 (codigo, slug, titulo, descripcion, contenido, estado)
       values ($1,$2,$3,$4,$5,$6) returning id`,
      [encuesta.codigo, encuesta.slug, encuesta.titulo, encuesta.descripcion, encuesta.contenido, encuesta.estado],
    );
    const id = rows[0].id;
    let orden = 1;
    for (const p of encuesta.preguntas) {
      await cliente.query(
        `insert into public.lp03 (encuesta_id, orden, seccion, codigo, tipo, enunciado, ayuda, opciones, obligatoria, permite_otro, config)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          id, orden++, p.seccion, p.codigo, p.tipo, p.enunciado, p.ayuda ?? null,
          JSON.stringify(p.opciones ?? []), !!p.obligatoria, !!p.permite_otro, p.config ?? {},
        ],
      );
    }
    console.log(`Encuesta sembrada: /e/${encuesta.slug} (${encuesta.preguntas.length} preguntas)`);
  }
  await cliente.query("commit");

  const t = await cliente.query("select codigo, nombre from public.lp00 order by orden");
  console.log("Tablas lp:", t.rows.map((r) => `${r.codigo}=${r.nombre}`).join(", "));
} catch (e) {
  await cliente.query("rollback");
  throw e;
} finally {
  await cliente.end();
}
