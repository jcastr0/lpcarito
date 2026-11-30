import "server-only";
import { headers } from "next/headers";

/** Dominio público con el que se comparten los enlaces (encuestas, informes). */
export const DOMINIO = "https://www.caritogranados.com";

export async function urlBase(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  // En local se usa el servidor de desarrollo; en cualquier otro caso, el dominio propio (no *.vercel.app).
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) return `http://${host}`;
  return DOMINIO;
}
