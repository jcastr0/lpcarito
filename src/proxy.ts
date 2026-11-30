import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, RUTA_CAMBIAR_CLAVE, verificarSesion } from "@/lib/lp/token";

// Chequeo optimista: la verificación real se repite en cada página/acción (requerirSesion).
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const s = await verificarSesion(request.cookies.get(COOKIE_SESION)?.value);
    if (!s) return NextResponse.redirect(new URL("/admin/login", request.url));
    if (s.cc && pathname !== RUTA_CAMBIAR_CLAVE) return NextResponse.redirect(new URL(RUTA_CAMBIAR_CLAVE, request.url));
  }
  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/e/:path*", "/i/:path*"],
};
