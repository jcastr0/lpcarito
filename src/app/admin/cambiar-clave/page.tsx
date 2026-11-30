import type { Metadata } from "next";
import Link from "next/link";
import { requerirSesion } from "@/lib/lp/sesion";
import CambiarClaveForm from "./CambiarClaveForm";

export const metadata: Metadata = { title: "Panel — Cambiar contraseña", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const s = await requerirSesion({ enCambioClave: true });
  return (
    <main className="min-h-dvh flex items-center justify-center bg-carbon px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-light">Hola, {s.nom}</p>
          <h1 className="mt-3 font-heading text-3xl text-beige-light">
            {s.cc ? "Crea tu contraseña" : "Cambiar contraseña"}
          </h1>
          {s.cc && (
            <p className="mt-3 text-sm leading-relaxed text-beige-dark/80">
              Por seguridad, cambia la contraseña temporal antes de entrar al panel.
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-beige-light p-6 shadow-2xl shadow-black/30">
          <CambiarClaveForm />
        </div>
        {!s.cc && (
          <p className="mt-6 text-center">
            <Link href="/admin" className="text-sm text-beige-dark/80 underline underline-offset-2">
              Volver al panel
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
