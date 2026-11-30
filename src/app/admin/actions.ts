"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/lp/db";
import { requerirSesion } from "@/lib/lp/sesion";
import { COOKIE_SESION, DURACION_SESION_S, firmarSesion } from "@/lib/lp/token";

const MAX_INTENTOS = 5;
const BLOQUEO_MIN = 15;
// Hash ficticio para que el tiempo de respuesta no revele si el usuario existe.
const HASH_FICTICIO = "$2b$12$q8LkbewRoenjuc8dTi4AWu96IZBOrK.IY09nInX2cUCpE0DnxkiWK";

export type EstadoLogin = { error?: string };

export async function iniciarSesion(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const usuario = String(form.get("usuario") ?? "").trim().toLowerCase();
  const clave = String(form.get("clave") ?? "");
  if (!usuario || !clave) return { error: "Escribe tu usuario y contraseña." };

  const { data: u } = await db()
    .from("lp01")
    .select("id, usuario, nombre, password_hash, activo, intentos_fallidos, bloqueado_hasta")
    .eq("usuario", usuario)
    .maybeSingle();

  if (u?.bloqueado_hasta && new Date(u.bloqueado_hasta) > new Date()) {
    return { error: `Demasiados intentos. Intenta de nuevo en unos minutos.` };
  }

  const ok = await bcrypt.compare(clave, u?.password_hash ?? HASH_FICTICIO);
  if (!u || !ok || !u.activo) {
    if (u) {
      const intentos = (u.intentos_fallidos ?? 0) + 1;
      const bloquear = intentos >= MAX_INTENTOS;
      await db()
        .from("lp01")
        .update({
          intentos_fallidos: bloquear ? 0 : intentos,
          bloqueado_hasta: bloquear ? new Date(Date.now() + BLOQUEO_MIN * 60_000).toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", u.id);
    }
    return { error: "Usuario o contraseña incorrectos." };
  }

  await db()
    .from("lp01")
    .update({ intentos_fallidos: 0, bloqueado_hasta: null, ultimo_acceso: new Date().toISOString() })
    .eq("id", u.id);

  const token = await firmarSesion({ sub: u.id, usr: u.usuario, nom: u.nombre });
  (await cookies()).set(COOKIE_SESION, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION_S,
  });
  redirect("/admin");
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE_SESION);
  redirect("/admin/login");
}

export async function cambiarEstado(form: FormData) {
  await requerirSesion();
  const id = String(form.get("id") ?? "");
  const estado = String(form.get("estado") ?? "");
  if (!["abierta", "cerrada", "borrador"].includes(estado)) return;
  await db().from("lp02").update({ estado, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath(`/admin/encuestas/${id}`);
  revalidatePath("/admin");
}

export async function borrarRespuesta(form: FormData) {
  await requerirSesion();
  const id = String(form.get("id") ?? "");
  const encuestaId = String(form.get("encuesta_id") ?? "");
  await db().from("lp04").delete().eq("id", id).eq("encuesta_id", encuestaId);
  revalidatePath(`/admin/encuestas/${encuestaId}`);
}
