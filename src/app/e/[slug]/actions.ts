"use server";

import { cookies, headers } from "next/headers";
import { db, encuestaPorSlug, preguntasDe } from "@/lib/lp/db";
import { limpiarRespuestas } from "@/lib/lp/validar";
import { COOKIE_SESION, verificarSesion } from "@/lib/lp/token";
import type { Respuestas } from "@/lib/lp/tipos";

export type ResultadoEnvio = { ok: true; prueba?: boolean } | { ok: false; error: string; codigo?: string };

/** Hay una sesión de administración válida (para la vista previa de encuestas en borrador). */
export async function esAdministrador(): Promise<boolean> {
  const s = await verificarSesion((await cookies()).get(COOKIE_SESION)?.value);
  if (!s || s.cc) return false;
  const { data } = await db().from("lp01").select("activo, debe_cambiar_clave").eq("id", s.sub).maybeSingle();
  return !!data?.activo && !data.debe_cambiar_clave;
}

export async function enviarRespuesta(input: {
  slug: string;
  respuestas: Respuestas;
  autoriza: boolean;
  autorizaInfo?: boolean;
  inicio: number;
  trampa: string;
}): Promise<ResultadoEnvio> {
  // Anti-spam ligero: campo trampa y tiempo mínimo de llenado.
  if (input.trampa) return { ok: true };
  if (!input.inicio || Date.now() - input.inicio < 10_000) {
    return { ok: false, error: "Parece que fue muy rápido. Revisa tus respuestas e intenta de nuevo." };
  }

  const encuesta = await encuestaPorSlug(String(input.slug ?? ""));
  if (!encuesta) return { ok: false, error: "Esta encuesta no está disponible." };

  // Encuesta no abierta: solo admins en vista previa; la respuesta queda marcada como prueba.
  let prueba = false;
  if (encuesta.estado !== "abierta") {
    if (!(await esAdministrador())) return { ok: false, error: "Esta encuesta no está recibiendo respuestas en este momento." };
    prueba = true;
  }

  const preguntas = await preguntasDe(encuesta.id);
  const r = limpiarRespuestas(preguntas, input.respuestas ?? {}, !!input.autoriza);
  if (!r.ok) return { ok: false, error: r.error, codigo: r.codigo };

  const ua = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  const { error } = await db().from("lp04").insert({
    encuesta_id: encuesta.id,
    datos: r.datos,
    autoriza_contacto: r.autoriza,
    autoriza_info: r.autoriza ? !!input.autorizaInfo : null,
    user_agent: ua,
    ...(prueba ? { valida: false, motivo_invalida: "prueba" } : {}),
  });
  if (error) {
    console.error("lp04 insert", error);
    return { ok: false, error: "No pudimos guardar tu respuesta. Intenta de nuevo en un momento." };
  }
  return { ok: true, prueba };
}
