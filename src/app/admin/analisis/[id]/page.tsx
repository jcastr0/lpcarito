import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Newsreader, Public_Sans } from "next/font/google";
import { destacadosDe, encuestaPorId, preguntasDe, respuestasDe } from "@/lib/lp/db";
import { armarMentoria } from "@/lib/lp/informe";
import { requerirSesion } from "@/lib/lp/sesion";
import { urlBase } from "@/lib/lp/url";
import AnalisisValidacion from "@/components/lp/AnalisisValidacion";

const serif = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", style: ["normal", "italic"], display: "swap" });
const sans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", display: "swap" });

export const metadata: Metadata = { title: "Análisis de la validación", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requerirSesion();
  const { id } = await params;
  const encuesta = await encuestaPorId(id);
  if (!encuesta?.contenido.analisis) notFound();
  const [preguntas, filas, destacados, base] = await Promise.all([preguntasDe(id), respuestasDe(id), destacadosDe(id), urlBase()]);
  const m = armarMentoria(encuesta, preguntas, filas, destacados, base);
  return (
    <AnalisisValidacion
      fuentes={`${serif.variable} ${sans.variable}`}
      volver={{ href: `/admin/encuestas/${id}`, texto: "Volver al panel" }}
      d={{
        marca: m.marca,
        logo: encuesta.contenido.logo?.color,
        titulo: encuesta.contenido.titulo,
        analisis: encuesta.contenido.analisis,
        diligenciaron: m.diligenciaron,
        validas: m.validas,
        meta: m.meta,
        porDia: m.porDia,
        sectores: m.sectores,
        destacados: m.destacados,
      }}
    />
  );
}
