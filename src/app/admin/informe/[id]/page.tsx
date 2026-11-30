import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destacadosDe, encuestaPorId, preguntasDe, respuestasDe } from "@/lib/lp/db";
import { armarInforme, armarMentoria } from "@/lib/lp/informe";
import { urlBase } from "@/lib/lp/url";
import InformeMentoria from "@/components/lp/InformeMentoria";
import { requerirSesion } from "@/lib/lp/sesion";
import type { Respuestas } from "@/lib/lp/tipos";
import InformeVista from "@/components/lp/InformeVista";

export const metadata: Metadata = { title: "Informe de resultados", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requerirSesion();
  const { id } = await params;
  const encuesta = await encuestaPorId(id);
  if (!encuesta) notFound();
  if (encuesta.contenido.informe === "mentoria") {
    const [pm, fm, dm, base] = await Promise.all([preguntasDe(id), respuestasDe(id), destacadosDe(id), urlBase()]);
    return <InformeMentoria d={armarMentoria(encuesta, pm, fm, dm, base)} volver={{ href: `/admin/encuestas/${id}`, texto: "Volver al panel" }} />;
  }
  const [preguntas, filas] = await Promise.all([preguntasDe(id), respuestasDe(id)]);
  const informe = armarInforme(encuesta.contenido, preguntas, filas.filter((f) => f.valida) as { created_at: string; datos: Respuestas; autoriza_contacto: boolean | null }[]);
  return <InformeVista informe={informe} tituloEncuesta={encuesta.titulo} volver={{ href: `/admin/encuestas/${id}`, texto: "Volver al panel" }} />;
}
