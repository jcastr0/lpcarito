import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { encuestaPorId, preguntasDe, respuestasDe } from "@/lib/lp/db";
import { armarInforme } from "@/lib/lp/informe";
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
  const [preguntas, filas] = await Promise.all([preguntasDe(id), respuestasDe(id)]);
  const informe = armarInforme(encuesta.contenido, preguntas, filas as { created_at: string; datos: Respuestas; autoriza_contacto: boolean | null }[]);
  return <InformeVista informe={informe} tituloEncuesta={encuesta.titulo} volver={{ href: `/admin/encuestas/${id}`, texto: "Volver al panel" }} />;
}
