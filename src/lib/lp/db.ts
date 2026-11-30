import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Encuesta, Pregunta, Responsable } from "./tipos";

let cliente: SupabaseClient | null = null;

/** Cliente con service role: SOLO servidor. Las tablas lp tienen RLS sin políticas. */
export function db(): SupabaseClient {
  if (cliente) return cliente;
  const url = process.env.STORAGE_CARITO_SUPABASE_URL;
  const key = process.env.STORAGE_CARITO_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Faltan variables STORAGE_CARITO_SUPABASE_URL / SERVICE_ROLE_KEY");
  cliente = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cliente;
}

const COLS_ENCUESTA = "id, codigo, slug, titulo, descripcion, contenido, estado, created_at, informe_token, informe_publico, propuesta_final, propuesta_final_aportes";

export async function encuestaPorSlug(slug: string): Promise<Encuesta | null> {
  const { data, error } = await db().from("lp02").select(COLS_ENCUESTA).eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data as Encuesta | null;
}

export async function encuestaPorId(id: string): Promise<Encuesta | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await db().from("lp02").select(COLS_ENCUESTA).eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Encuesta | null;
}

export async function preguntasDe(encuestaId: string): Promise<Pregunta[]> {
  const { data, error } = await db()
    .from("lp03")
    .select("id, orden, seccion, codigo, tipo, enunciado, ayuda, opciones, obligatoria, permite_otro, config")
    .eq("encuesta_id", encuestaId)
    .order("orden");
  if (error) throw error;
  return (data ?? []) as Pregunta[];
}

export async function encuestaPorInforme(token: string): Promise<Encuesta | null> {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const { data, error } = await db().from("lp02").select(COLS_ENCUESTA).eq("informe_token", token).eq("informe_publico", true).maybeSingle();
  if (error) throw error;
  return data as Encuesta | null;
}

export async function respuestasDe(encuestaId: string) {
  const { data, error } = await db()
    .from("lp04")
    .select("id, created_at, datos, autoriza_contacto, autoriza_info, valida, motivo_invalida")
    .eq("encuesta_id", encuestaId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as FilaCompleta[];
}

export type FilaCompleta = {
  id: string;
  created_at: string;
  datos: import("./tipos").Respuestas;
  autoriza_contacto: boolean | null;
  autoriza_info: boolean | null;
  valida: boolean;
  motivo_invalida: "prueba" | "duplicado" | "no_cliente" | "otro" | null;
};

export type Destacado = {
  id: string;
  respuesta_id: string;
  pregunta_codigo: string;
  extracto: string;
  explicacion: string;
  orden: number;
};

export async function destacadosDe(encuestaId: string): Promise<Destacado[]> {
  const { data, error } = await db()
    .from("lp05")
    .select("id, respuesta_id, pregunta_codigo, extracto, explicacion, orden")
    .eq("encuesta_id", encuestaId)
    .order("orden")
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as Destacado[];
}

/** Datos del responsable del tratamiento (política general de datos). */
export async function responsable(): Promise<Responsable | null> {
  const { data } = await db().from("lp06").select("valor").eq("clave", "responsable").maybeSingle();
  return (data?.valor as Responsable | undefined) ?? null;
}
