import type { Metadata, Viewport } from "next";
import { encuestaPorSlug, preguntasDe } from "@/lib/lp/db";
import { resolverContenido } from "@/lib/lp/plantilla";
import EncuestaForm from "./EncuestaForm";
import { esAdministrador } from "./actions";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#8B6F7E" };

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = await encuestaPorSlug(slug);
  const title = e ? `${e.contenido.marca} — Encuesta` : "Encuesta";
  const description = e?.contenido.subtitulo ?? e?.contenido.titulo ?? "";
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title: e?.contenido.titulo ?? title, description, type: "website" },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const encuesta = await encuestaPorSlug(slug);
  // Vista previa: una encuesta en borrador/cerrada solo la ve quien tiene sesión en el panel.
  const vistaPrevia = !!encuesta && encuesta.estado !== "abierta" && (await esAdministrador());

  if (!encuesta || (encuesta.estado !== "abierta" && !vistaPrevia)) {
    return (
      <main className="min-h-dvh flex items-center justify-center px-6 text-center">
        <div className="max-w-sm">
          <p className="font-heading text-2xl text-carbon">
            {encuesta?.estado === "cerrada" ? "Esta encuesta ya cerró" : "Encuesta no disponible"}
          </p>
          <p className="mt-3 text-carbon-light">
            {encuesta?.estado === "cerrada"
              ? "Gracias por tu interés. Ya no estamos recibiendo respuestas."
              : "Revisa que el enlace esté completo."}
          </p>
        </div>
      </main>
    );
  }

  const preguntas = await preguntasDe(encuesta.id);
  return <EncuestaForm slug={slug} contenido={resolverContenido(encuesta.contenido)} preguntas={preguntas} vistaPrevia={vistaPrevia} />;
}
