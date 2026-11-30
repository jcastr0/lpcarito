"use client";

import { useActionState } from "react";
import { iniciarSesion, type EstadoLogin } from "../actions";

export default function LoginForm() {
  const [estado, accion, pendiente] = useActionState<EstadoLogin, FormData>(iniciarSesion, {});
  return (
    <form action={accion} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-carbon-light">Usuario o correo</span>
        <input name="usuario" required autoComplete="username" autoCapitalize="none" inputMode="email" className="campo" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-carbon-light">Contraseña</span>
        <input name="clave" type="password" required autoComplete="current-password" className="campo" />
      </label>
      {estado.error && (
        <p role="alert" className="rounded-lg bg-[#B4483C]/10 px-3 py-2 text-sm text-[#8F3A30]">
          {estado.error}
        </p>
      )}
      <button disabled={pendiente} className="btn-primario w-full">
        {pendiente ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
