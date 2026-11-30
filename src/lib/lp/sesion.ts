import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { COOKIE_SESION, RUTA_CAMBIAR_CLAVE, verificarSesion, type DatosSesion } from "./token";

/**
 * Verifica cookie + que el usuario siga activo. Redirige al login si no hay sesión válida
 * y a cambiar contraseña si está pendiente (salvo en esa misma página).
 */
export async function requerirSesion(opts: { enCambioClave?: boolean } = {}): Promise<DatosSesion> {
  const token = (await cookies()).get(COOKIE_SESION)?.value;
  const s = await verificarSesion(token);
  if (!s) redirect("/admin/login");
  const { data } = await db().from("lp01").select("activo, debe_cambiar_clave").eq("id", s.sub).maybeSingle();
  if (!data?.activo) redirect("/admin/login");
  if (data.debe_cambiar_clave && !opts.enCambioClave) redirect(RUTA_CAMBIAR_CLAVE);
  return { ...s, cc: !!data.debe_cambiar_clave };
}
