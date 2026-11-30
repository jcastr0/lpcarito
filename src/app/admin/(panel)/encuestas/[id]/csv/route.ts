import { cookies } from "next/headers";
import { db, encuestaPorId, preguntasDe } from "@/lib/lp/db";
import { textoRespuesta } from "@/lib/lp/resumen";
import { COOKIE_SESION, verificarSesion } from "@/lib/lp/token";
import type { Respuestas } from "@/lib/lp/tipos";

export const dynamic = "force-dynamic";

const celda = (v: unknown) => {
  const s = String(v ?? "");
  // Evita inyección de fórmulas en Excel
  const seguro = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${seguro.replace(/"/g, '""')}"`;
};

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await verificarSesion((await cookies()).get(COOKIE_SESION)?.value);
  if (!s) return new Response("No autorizado", { status: 401 });
  const { data: u } = await db().from("lp01").select("activo").eq("id", s.sub).maybeSingle();
  if (!u?.activo) return new Response("No autorizado", { status: 401 });

  const { id } = await params;
  const encuesta = await encuestaPorId(id);
  if (!encuesta) return new Response("No encontrada", { status: 404 });

  const preguntas = await preguntasDe(id);
  const { data } = await db()
    .from("lp04")
    .select("created_at, datos, autoriza_contacto, autoriza_info, valida, motivo_invalida")
    .eq("encuesta_id", id)
    .order("created_at");

  const contacto = preguntas.find((p) => p.tipo === "contacto");
  const campos = contacto?.config.campos ?? [];
  const normales = preguntas.filter((p) => p.tipo !== "contacto");

  const encabezado = [
    "fecha_hora",
    ...normales.map((p) => p.codigo),
    ...campos.map((c) => `contacto_${c.clave}`),
    "autoriza_contacto",
    "autoriza_info_futura",
    "valida",
    "motivo_no_valida",
  ];
  type F = { created_at: string; datos: Respuestas; autoriza_contacto: boolean | null; autoriza_info: boolean | null; valida: boolean; motivo_invalida: string | null };
  const filas = ((data ?? []) as F[]).map((f) => {
    const c = (contacto ? f.datos[contacto.codigo] : undefined) as Record<string, string> | undefined;
    return [
      new Date(f.created_at).toLocaleString("es-CO", { timeZone: "America/Bogota" }),
      ...normales.map((p) => textoRespuesta(p, f.datos)),
      ...campos.map((k) => c?.[k.clave] ?? ""),
      f.autoriza_contacto === null ? "" : f.autoriza_contacto ? "Sí" : "No",
      f.autoriza_info === null ? "" : f.autoriza_info ? "Sí" : "No",
      f.valida ? "Sí" : "No",
      f.motivo_invalida ?? "",
    ];
  });

  const csv = "﻿" + [encabezado, ...filas].map((fila) => fila.map(celda).join(";")).join("\r\n");
  const nombre = `${encuesta.codigo}-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombre}"`,
      "Cache-Control": "no-store",
    },
  });
}
