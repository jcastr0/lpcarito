import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { COOKIE_SESION, verificarSesion, type DatosSesion } from "./token";

/** Verifica cookie + que el usuario siga activo. Redirige al login si no hay sesión válida. */
export async function requerirSesion(): Promise<DatosSesion> {
  const token = (await cookies()).get(COOKIE_SESION)?.value;
  const s = await verificarSesion(token);
  if (!s) redirect("/admin/login");
  const { data } = await db().from("lp01").select("activo").eq("id", s.sub).maybeSingle();
  if (!data?.activo) redirect("/admin/login");
  return s;
}
