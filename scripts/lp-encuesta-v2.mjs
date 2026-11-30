// Reemplaza el contenido de la encuesta "validacion-ej-2026" por la versión corregida (5 preguntas abiertas).
// Conserva el enlace (slug) y la deja en BORRADOR. Por seguridad, solo corre si no tiene respuestas válidas.
// Uso: npm run lp:encuesta-v2
import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";
import pg from "pg";
import { encuestaV2 as e } from "../db/lp/encuesta-validacion-ej-v2.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(raiz, ".env.local"), quiet: true });

const cliente = new pg.Client({
  connectionString: process.env.STORAGE_CARITO_POSTGRES_URL_NON_POOLING.replace(/[?&]sslmode=[^&]*/g, ""),
  ssl: { rejectUnauthorized: false },
});
await cliente.connect();
try {
  await cliente.query("begin");
  const { rows } = await cliente.query("select id, slug, contenido from public.lp02 where codigo = $1 for update", [e.codigo]);
  if (!rows.length) throw new Error(`No existe la encuesta ${e.codigo}`);
  const { id, slug, contenido: actual } = rows[0];
  if (actual?.version === 2) {
    console.log("La encuesta ya está en la versión 2; no se modifica.");
    await cliente.query("rollback");
    process.exit(0);
  }
  const n = await cliente.query("select count(*)::int as n from public.lp04 where encuesta_id = $1", [id]);
  if (n.rows[0].n > 0) throw new Error(`La encuesta tiene ${n.rows[0].n} respuestas; no se reemplaza para no perder datos.`);

  await cliente.query(
    "update public.lp02 set titulo=$2, descripcion=$3, contenido=$4, estado='borrador', updated_at=now() where id=$1",
    [id, e.titulo, e.descripcion, e.contenido],
  );
  await cliente.query("delete from public.lp03 where encuesta_id = $1", [id]);
  let orden = 1;
  for (const p of e.preguntas) {
    await cliente.query(
      `insert into public.lp03 (encuesta_id, orden, seccion, codigo, tipo, enunciado, ayuda, opciones, obligatoria, permite_otro, config)
       values ($1,$2,$3,$4,$5,$6,$7,'[]'::jsonb,$8,false,$9)`,
      [id, orden++, p.seccion, p.codigo, p.tipo, p.enunciado, p.ayuda ?? null, !!p.obligatoria, p.config ?? {}],
    );
  }
  await cliente.query("commit");
  console.log(`Encuesta actualizada a la versión 2 (${e.preguntas.length} bloques). Enlace: /e/${slug} · estado: borrador`);
} catch (err) {
  await cliente.query("rollback");
  throw err;
} finally {
  await cliente.end();
}
