import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Encuesta, Pregunta } from "./tipos";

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

const COLS_ENCUESTA = "id, codigo, slug, titulo, descripcion, contenido, estado, created_at";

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
