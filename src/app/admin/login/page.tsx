import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Panel — Ingresar", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-carbon px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-light">Panel administrativo</p>
          <h1 className="mt-3 font-heading text-3xl text-beige-light">Encuestas</h1>
        </div>
        <div className="rounded-2xl bg-beige-light p-6 shadow-2xl shadow-black/30">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
