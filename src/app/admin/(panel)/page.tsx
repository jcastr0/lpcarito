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

const META = 20;

export default async function Page({ searchParams }: { searchParams: Promise<{ clave?: string }> }) {
  const { clave } = await searchParams;
  const { data } = await db()
    .from("lp02")
    .select("id, codigo, slug, titulo, descripcion, contenido, estado, created_at")
    .order("created_at", { ascending: false });
  const encuestas = (data ?? []) as Encuesta[];

  const stats = await Promise.all(
    encuestas.map(async (e) => {
      const [{ count }, { data: ultima }] = await Promise.all([
        db().from("lp04").select("id", { count: "exact", head: true }).eq("encuesta_id", e.id),
        db().from("lp04").select("created_at").eq("encuesta_id", e.id).order("created_at", { ascending: false }).limit(1),
      ]);
      return { total: count ?? 0, ultima: ultima?.[0]?.created_at as string | undefined };
    }),
  );
  const base = await urlBase();

  return (
    <div>
      {clave === "ok" && (
        <p className="mb-5 rounded-xl bg-teal/15 px-4 py-3 text-sm text-[#3F6462]">Contraseña actualizada correctamente.</p>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage">Panel administrativo</p>
          <h1 className="mt-1 font-heading text-2xl text-carbon lg:text-4xl">Tus encuestas</h1>
        </div>
        <p className="text-sm text-carbon-light">
          {encuestas.length} encuesta{encuestas.length === 1 ? "" : "s"} · {stats.reduce((a, s) => a + s.total, 0)} respuestas en total
        </p>
      </div>

      <div className="mt-6 grid gap-5 2xl:grid-cols-2">
        {encuestas.map((e, i) => {
          const enlace = `${base}/e/${e.slug}`;
          const msg = e.contenido.whatsapp?.replace("{ENLACE}", enlace) ?? enlace;
          const { total, ultima } = stats[i];
          const pct = Math.min(100, Math.round((total / META) * 100));
          return (
            <article
              key={e.id}
              className="overflow-hidden rounded-2xl border border-beige-dark bg-white shadow-sm lg:grid lg:grid-cols-[minmax(0,1fr)_320px]"
            >
              <div className="p-5 lg:p-7">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${ESTADOS[e.estado]}`}>{e.estado}</span>
                <h2 className="mt-3 font-heading text-xl leading-snug text-carbon lg:text-2xl">{e.titulo}</h2>
                {e.descripcion && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-carbon-light">{e.descripcion}</p>}

                <div className="mt-5">
                  <p className="text-xs font-medium text-carbon-light">Enlace para compartir</p>
                  <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                    <p className="flex-1 break-all rounded-lg bg-beige px-3 py-2.5 font-mono text-xs text-carbon-light sm:truncate">{enlace}</p>
                    <Copiar texto={enlace} etiqueta="Copiar enlace" className="btn-secundario !min-h-10 text-sm whitespace-nowrap" />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <Link href={`/admin/encuestas/${e.id}`} className="btn-primario col-span-2 !min-h-11 text-sm sm:col-span-1 sm:px-6">
                    Ver resultados
                  </Link>
                  <Copiar texto={msg} etiqueta="Copiar mensaje WhatsApp" className="btn-secundario !min-h-11 text-sm" />
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secundario !min-h-11 text-sm"
                  >
                    Compartir por WhatsApp
                  </a>
                  <a href={enlace} target="_blank" rel="noopener noreferrer" className="btn-secundario col-span-2 !min-h-11 text-sm sm:col-span-1">
                    Abrir encuesta
                  </a>
                </div>
              </div>

              <div className="flex flex-col justify-center border-t border-beige-dark bg-beige-light p-5 lg:border-t-0 lg:border-l lg:p-7">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="font-heading text-5xl leading-none text-sage-dark tabular-nums">{total}</p>
                    <p className="mt-1 text-sm text-carbon-light">respuestas</p>
                  </div>
                  <p className="text-sm font-medium text-carbon tabular-nums">Meta {META}</p>
                </div>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-beige-dark">
                  <div className="h-full rounded-full bg-gradient-to-r from-sage to-gold" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-xs text-carbon-light">
                  {total >= META ? "¡Meta alcanzada!" : `Faltan ${META - total} para la meta`}
                  {ultima &&
                    ` · última: ${new Date(ultima).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" })}`}
                </p>
              </div>
            </article>
          );
        })}
        {!encuestas.length && <p className="text-carbon-light">Aún no hay encuestas.</p>}
      </div>
    </div>
  );
}
