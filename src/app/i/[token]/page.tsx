import type { Metadata } from "next";
import { encuestaPorInforme, preguntasDe, respuestasDe } from "@/lib/lp/db";
import { armarInforme } from "@/lib/lp/informe";
import type { Respuestas } from "@/lib/lp/tipos";
import InformeVista from "@/components/lp/InformeVista";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Informe de resultados", robots: { index: false, follow: false } };

// Enlace privado de solo lectura: resultados agregados, nunca datos de contacto.
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const encuesta = await encuestaPorInforme(token);
  if (!encuesta) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6 text-center">
        <div className="max-w-sm">
          <p className="font-heading text-2xl text-carbon">Informe no disponible</p>
          <p className="mt-3 text-carbon-light">El enlace no existe o fue desactivado.</p>
        </div>
      </main>
    );
  }
  const [preguntas, filas] = await Promise.all([preguntasDe(encuesta.id), respuestasDe(encuesta.id)]);
  const informe = armarInforme(encuesta.contenido, preguntas, filas as { created_at: string; datos: Respuestas; autoriza_contacto: boolean | null }[]);
  return <InformeVista informe={informe} tituloEncuesta={encuesta.titulo} />;
}
