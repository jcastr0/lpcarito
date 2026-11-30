"use server";

import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/lp/db";
import { requerirSesion } from "@/lib/lp/sesion";
import { COOKIE_SESION, DURACION_SESION_S, RUTA_CAMBIAR_CLAVE, firmarSesion, type DatosSesion } from "@/lib/lp/token";

const MAX_INTENTOS = 5;
const BLOQUEO_MIN = 15;
// Hash ficticio para que el tiempo de respuesta no revele si el usuario existe.
const HASH_FICTICIO = "$2b$12$q8LkbewRoenjuc8dTi4AWu96IZBOrK.IY09nInX2cUCpE0DnxkiWK";

export type EstadoLogin = { error?: string };

export async function iniciarSesion(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const usuario = String(form.get("usuario") ?? "").trim().toLowerCase();
  const clave = String(form.get("clave") ?? "");
  if (!usuario || !clave) return { error: "Escribe tu usuario y contraseña." };
  if (!/^[a-z0-9._@+-]{3,120}$/.test(usuario)) return { error: "Usuario o contraseña incorrectos." };

  // Login por usuario o por correo
  const { data: u } = await db()
    .from("lp01")
    .select("id, usuario, nombre, password_hash, activo, intentos_fallidos, bloqueado_hasta, debe_cambiar_clave")
    .eq(usuario.includes("@") ? "email" : "usuario", usuario)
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

  await guardarCookie({ sub: u.id, usr: u.usuario, nom: u.nombre, cc: !!u.debe_cambiar_clave });
  redirect(u.debe_cambiar_clave ? RUTA_CAMBIAR_CLAVE : "/admin");
}

async function guardarCookie(d: DatosSesion) {
  const token = await firmarSesion(d);
  (await cookies()).set(COOKIE_SESION, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION_S,
  });
}

export type EstadoCambio = { error?: string };

export async function cambiarClave(_: EstadoCambio, form: FormData): Promise<EstadoCambio> {
  const s = await requerirSesion({ enCambioClave: true });
  const actual = String(form.get("actual") ?? "");
  const nueva = String(form.get("nueva") ?? "");
  const confirmar = String(form.get("confirmar") ?? "");

  if (nueva.length < 10) return { error: "La nueva contraseña debe tener al menos 10 caracteres." };
  if (nueva !== confirmar) return { error: "La confirmación no coincide con la nueva contraseña." };
  if (nueva === actual) return { error: "La nueva contraseña debe ser distinta a la actual." };

  const { data: u } = await db().from("lp01").select("password_hash").eq("id", s.sub).maybeSingle();
  if (!u || !(await bcrypt.compare(actual, u.password_hash))) return { error: "La contraseña actual no es correcta." };

  const hash = await bcrypt.hash(nueva, 12);
  const { error } = await db()
    .from("lp01")
    .update({ password_hash: hash, debe_cambiar_clave: false, updated_at: new Date().toISOString() })
    .eq("id", s.sub);
  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };

  await guardarCookie({ sub: s.sub, usr: s.usr, nom: s.nom, cc: false });
  redirect("/admin?clave=ok");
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

/** Activa/desactiva el enlace privado del informe. "nuevo" genera un enlace distinto (invalida el anterior). */
export async function configurarInforme(form: FormData) {
  await requerirSesion();
  const id = String(form.get("id") ?? "");
  const accion = String(form.get("accion") ?? "");
  const { data: e } = await db().from("lp02").select("informe_token").eq("id", id).maybeSingle();
  if (!e) return;
  const cambios: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (accion === "activar") {
    cambios.informe_publico = true;
    if (!e.informe_token) cambios.informe_token = randomBytes(18).toString("base64url");
  } else if (accion === "desactivar") {
    cambios.informe_publico = false;
  } else if (accion === "nuevo") {
    cambios.informe_token = randomBytes(18).toString("base64url");
    cambios.informe_publico = true;
  } else return;
  await db().from("lp02").update(cambios).eq("id", id);
  revalidatePath(`/admin/encuestas/${id}`);
}

const MOTIVOS = ["prueba", "duplicado", "no_cliente", "otro"];
const texto = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? "").trim().slice(0, max);

/** Marca una respuesta como válida o no válida (prueba, duplicado, no es cliente, otro). */
export async function marcarValidez(form: FormData) {
  await requerirSesion();
  const id = texto(form, "id");
  const encuestaId = texto(form, "encuesta_id");
  const motivo = texto(form, "motivo");
  const valida = motivo === "valida";
  if (!valida && !MOTIVOS.includes(motivo)) return;
  await db()
    .from("lp04")
    .update({ valida, motivo_invalida: valida ? null : motivo })
    .eq("id", id)
    .eq("encuesta_id", encuestaId);
  revalidatePath(`/admin/encuestas/${encuestaId}`);
}

/** Crea o actualiza un aporte destacado (extracto anonimizado + por qué aporta). */
export async function guardarDestacado(form: FormData) {
  await requerirSesion();
  const encuestaId = texto(form, "encuesta_id");
  const id = texto(form, "id");
  const extracto = texto(form, "extracto", 1500);
  const explicacion = texto(form, "explicacion", 1500);
  if (!extracto) return;
  if (id) {
    await db().from("lp05").update({ extracto, explicacion, updated_at: new Date().toISOString() }).eq("id", id).eq("encuesta_id", encuestaId);
  } else {
    const { count } = await db().from("lp05").select("id", { count: "exact", head: true }).eq("encuesta_id", encuestaId);
    await db().from("lp05").insert({
      encuesta_id: encuestaId,
      respuesta_id: texto(form, "respuesta_id"),
      pregunta_codigo: texto(form, "pregunta_codigo", 80),
      extracto,
      explicacion,
      orden: (count ?? 0) + 1,
    });
  }
  revalidatePath(`/admin/encuestas/${encuestaId}`);
}

export async function borrarDestacado(form: FormData) {
  await requerirSesion();
  const encuestaId = texto(form, "encuesta_id");
  await db().from("lp05").delete().eq("id", texto(form, "id")).eq("encuesta_id", encuestaId);
  revalidatePath(`/admin/encuestas/${encuestaId}`);
}

/** Propuesta de valor final: la escribe la emprendedora (sin IA). Aquí solo se guarda. */
export async function guardarPropuestaFinal(form: FormData) {
  await requerirSesion();
  const id = texto(form, "id");
  await db()
    .from("lp02")
    .update({
      propuesta_final: texto(form, "propuesta_final", 3000) || null,
      propuesta_final_aportes: texto(form, "propuesta_final_aportes", 3000) || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  revalidatePath(`/admin/encuestas/${id}`);
}

/** Datos institucionales que se muestran en la encuesta (NIT, razón social, firmante, canales). */
export async function guardarInstitucional(form: FormData) {
  await requerirSesion();
  const id = texto(form, "id");
  const { data } = await db().from("lp02").select("contenido").eq("id", id).maybeSingle();
  if (!data?.contenido?.institucional) return;
  const inst = {
    razonSocial: texto(form, "razonSocial", 200),
    nit: texto(form, "nit", 40),
    firmante: texto(form, "firmante", 120),
    cargo: texto(form, "cargo", 120),
    correo: texto(form, "correo", 200),
    telefono: texto(form, "telefono", 60),
    politica: texto(form, "politica", 300),
  };
  await db()
    .from("lp02")
    .update({ contenido: { ...data.contenido, institucional: inst }, updated_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath(`/admin/encuestas/${id}`);
}

export async function guardarResponsable(form: FormData) {
  await requerirSesion();
  const valor = {
    nombre: texto(form, "nombre", 200),
    nombreComercial: texto(form, "nombreComercial", 200),
    nit: texto(form, "nit", 40),
    correo: texto(form, "correo", 200),
    telefono: texto(form, "telefono", 60),
    domicilio: texto(form, "domicilio", 200),
    vigencia: /^\d{4}-\d{2}-\d{2}$/.test(texto(form, "vigencia", 10)) ? texto(form, "vigencia", 10) : new Date().toISOString().slice(0, 10),
  };
  await db().from("lp06").upsert({ clave: "responsable", valor, updated_at: new Date().toISOString() });
  revalidatePath("/admin/responsable");
  revalidatePath("/politica-de-datos");
  redirect("/admin/responsable?ok=1");
}
