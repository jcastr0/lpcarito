"use client";

import { useActionState } from "react";
import { cambiarClave, type EstadoCambio } from "../actions";

export default function CambiarClaveForm() {
  const [estado, accion, pendiente] = useActionState<EstadoCambio, FormData>(cambiarClave, {});
  return (
    <form action={accion} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-carbon-light">Contraseña actual</span>
        <input name="actual" type="password" required autoComplete="current-password" className="campo" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-carbon-light">Nueva contraseña</span>
        <input name="nueva" type="password" required minLength={10} autoComplete="new-password" className="campo" />
        <span className="mt-1 block text-xs text-carbon-light">Mínimo 10 caracteres.</span>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-carbon-light">Confirmar nueva contraseña</span>
        <input name="confirmar" type="password" required minLength={10} autoComplete="new-password" className="campo" />
      </label>
      {estado.error && (
        <p role="alert" className="rounded-lg bg-[#B4483C]/10 px-3 py-2 text-sm text-[#8F3A30]">
          {estado.error}
        </p>
      )}
      <button disabled={pendiente} className="btn-primario w-full">
        {pendiente ? "Guardando…" : "Guardar y entrar"}
      </button>
    </form>
  );
}
