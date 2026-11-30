import type { Metadata } from "next";
import Link from "next/link";
import { requerirSesion } from "@/lib/lp/sesion";
import { cerrarSesion } from "../actions";

export const metadata: Metadata = { title: "Panel — Encuestas", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requerirSesion();
  return (
    <div className="min-h-dvh bg-beige">
      <header className="sticky top-0 z-20 bg-carbon text-beige-light">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <Link href="/admin" className="flex items-center gap-3 font-heading text-lg"><span className="hidden rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-poppins text-[11px] font-medium tracking-wide text-gold-light lg:inline">Panel</span>
            Encuestas
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-beige-dark/80 sm:inline">{s.nom}</span>
            <Link href="/admin/responsable" className="rounded-lg px-2 py-1.5 text-beige-dark/80 hover:bg-white/10" title="Datos del responsable de datos personales">
              <span className="hidden sm:inline">Datos</span>
              <svg aria-label="Datos del responsable" viewBox="0 0 24 24" className="h-5 w-5 sm:hidden" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/admin/cambiar-clave" className="rounded-lg px-2 py-1.5 text-beige-dark/80 hover:bg-white/10" title="Cambiar contraseña">
              <span className="hidden sm:inline">Contraseña</span>
              <svg aria-label="Cambiar contraseña" viewBox="0 0 24 24" className="h-5 w-5 sm:hidden" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
              </svg>
            </Link>
            <form action={cerrarSesion}>
              <button className="rounded-lg border border-white/15 px-3 py-1.5 text-beige-dark hover:bg-white/10">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] px-4 py-6 pb-16 lg:px-8 lg:py-8">{children}</div>
    </div>
  );
}
