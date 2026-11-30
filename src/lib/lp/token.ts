// Firma/verificación del token de sesión (usable en proxy y servidor).
import { SignJWT, jwtVerify } from "jose";

export const COOKIE_SESION = "lp_sesion";
export const DURACION_SESION_S = 8 * 60 * 60;

export type DatosSesion = { sub: string; usr: string; nom: string };

function secreto() {
  const s = process.env.LP_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("LP_SESSION_SECRET no configurado (mín. 32 caracteres)");
  return new TextEncoder().encode(s);
}

export async function firmarSesion(d: DatosSesion): Promise<string> {
  return new SignJWT({ usr: d.usr, nom: d.nom })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(d.sub)
    .setIssuedAt()
    .setExpirationTime(`${DURACION_SESION_S}s`)
    .sign(secreto());
}

export async function verificarSesion(token: string | undefined): Promise<DatosSesion | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secreto(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { sub: payload.sub, usr: String(payload.usr ?? ""), nom: String(payload.nom ?? "") };
  } catch {
    return null;
  }
}
