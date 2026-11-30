import Link from "next/link";
import { db } from "@/lib/lp/db";
import { urlBase } from "@/lib/lp/url";
import type { Encuesta } from "@/lib/lp/tipos";
import Copiar from "./Copiar";

const ESTADOS: Record<string, string> = {
  abierta: "bg-teal/15 text-[#3F6462]",
  cerrada: "bg-carbon/10 text-carbon-light",
  borrador: "bg-gold/15 text-gold-dark",
};

export default async function Page() {
  const { data } = await db()
    .from("lp02")
    .select("id, codigo, slug, titulo, descripcion, contenido, estado, created_at")
    .order("created_at", { ascending: false });
  const encuestas = (data ?? []) as Encuesta[];

  const conteos = await Promise.all(
    encuestas.map(async (e) => {
      const { count } = await db().from("lp04").select("id", { count: "exact", head: true }).eq("encuesta_id", e.id);
      return count ?? 0;
    }),
  );
  const base = await urlBase();

  return (
    <div>
      <h1 className="font-heading text-2xl text-carbon">Tus encuestas</h1>
      <div className="mt-5 grid gap-4">
        {encuestas.map((e, i) => {
          const enlace = `${base}/e/${e.slug}`;
          const msg = e.contenido.whatsapp?.replace("{ENLACE}", enlace) ?? enlace;
          return (
            <article key={e.id} className="rounded-2xl border border-beige-dark bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${ESTADOS[e.estado]}`}>{e.estado}</span>
                  <h2 className="mt-2 font-semibold leading-snug text-carbon">{e.titulo}</h2>
                  {e.descripcion && <p className="mt-1 text-sm text-carbon-light">{e.descripcion}</p>}
                </div>
                <div className="text-right">
                  <p className="font-heading text-3xl text-sage-dark tabular-nums">{conteos[i]}</p>
                  <p className="text-xs text-carbon-light">respuestas</p>
                </div>
              </div>

              <p className="mt-4 break-all rounded-lg bg-beige px-3 py-2 font-mono text-xs text-carbon-light">{enlace}</p>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                <Link href={`/admin/encuestas/${e.id}`} className="btn-primario col-span-2 !min-h-11 text-sm sm:col-span-1">
                  Ver resultados
                </Link>
                <Copiar texto={enlace} etiqueta="Copiar enlace" className="btn-secundario !min-h-11 text-sm" />
                <Copiar texto={msg} etiqueta="Copiar mensaje WhatsApp" className="btn-secundario !min-h-11 text-sm" />
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secundario col-span-2 !min-h-11 text-sm sm:col-span-1"
                >
                  Compartir por WhatsApp
                </a>
                <a href={enlace} target="_blank" rel="noopener noreferrer" className="btn-secundario col-span-2 !min-h-11 text-sm sm:col-span-1">
                  Abrir encuesta
                </a>
              </div>
            </article>
          );
        })}
        {!encuestas.length && <p className="text-carbon-light">Aún no hay encuestas.</p>}
      </div>
    </div>
  );
}
