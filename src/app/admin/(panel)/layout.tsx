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
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="font-heading text-lg">
            Encuestas
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-beige-dark/80 sm:inline">{s.nom}</span>
            <form action={cerrarSesion}>
              <button className="rounded-lg border border-white/15 px-3 py-1.5 text-beige-dark hover:bg-white/10">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-6 pb-16">{children}</div>
    </div>
  );
}
