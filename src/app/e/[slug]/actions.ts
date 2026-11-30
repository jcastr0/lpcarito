"use server";

import { headers } from "next/headers";
import { db, encuestaPorSlug, preguntasDe } from "@/lib/lp/db";
import { limpiarRespuestas } from "@/lib/lp/validar";
import type { Respuestas } from "@/lib/lp/tipos";

export type ResultadoEnvio = { ok: true } | { ok: false; error: string; codigo?: string };

export async function enviarRespuesta(input: {
  slug: string;
  respuestas: Respuestas;
  autoriza: boolean;
  inicio: number;
  trampa: string;
}): Promise<ResultadoEnvio> {
  // Anti-spam ligero: campo trampa y tiempo mínimo de llenado.
  if (input.trampa) return { ok: true };
  if (!input.inicio || Date.now() - input.inicio < 10_000) {
    return { ok: false, error: "Parece que fue muy rápido. Revisa tus respuestas e intenta de nuevo." };
  }

  const encuesta = await encuestaPorSlug(String(input.slug ?? ""));
  if (!encuesta || encuesta.estado !== "abierta") {
    return { ok: false, error: "Esta encuesta no está recibiendo respuestas en este momento." };
  }

  const preguntas = await preguntasDe(encuesta.id);
  const r = limpiarRespuestas(preguntas, input.respuestas ?? {}, !!input.autoriza);
  if (!r.ok) return { ok: false, error: r.error, codigo: r.codigo };

  const ua = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  const { error } = await db().from("lp04").insert({
    encuesta_id: encuesta.id,
    datos: r.datos,
    autoriza_contacto: r.autoriza,
    user_agent: ua,
  });
  if (error) {
    console.error("lp04 insert", error);
    return { ok: false, error: "No pudimos guardar tu respuesta. Intenta de nuevo en un momento." };
  }
  return { ok: true };
}
