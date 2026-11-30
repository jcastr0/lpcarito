import Link from "next/link";
import { responsable } from "@/lib/lp/db";
import { guardarResponsable } from "../../actions";

export const dynamic = "force-dynamic";

const CAMPOS = [
  ["nombre", "Nombre completo de la responsable (persona natural)"],
  ["nombreComercial", "Nombre comercial"],
  ["nit", "NIT"],
  ["correo", "Correo de atención de datos"],
  ["telefono", "Teléfono"],
  ["domicilio", "Ciudad y dirección de domicilio (opcional)"],
] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const r = await responsable();
  const { ok } = await searchParams;
  return (
    <div className="max-w-3xl">
      <Link href="/admin" className="text-sm text-sage-dark hover:underline">
        ← Encuestas
      </Link>
      <h1 className="mt-3 font-heading text-3xl text-carbon">Datos del responsable</h1>
      <p className="mt-2 text-sm text-carbon-light">
        Se usan en la{" "}
        <a href="/politica-de-datos" target="_blank" rel="noopener" className="text-sage-dark underline">
          política de tratamiento de datos
        </a>{" "}
        general, enlazada en el pie de la página y en todas las encuestas.
      </p>
      {ok && <p className="mt-4 rounded-xl bg-teal/10 px-4 py-3 text-sm text-carbon">Datos guardados.</p>}
      <form action={guardarResponsable} className="mt-6 space-y-4 rounded-2xl border border-beige-dark bg-white p-5 lg:p-6">
        <div className="grid gap-4 md:grid-cols-2">
          {CAMPOS.map(([k, etiqueta]) => (
            <label key={k} className={`block ${k === "nombre" || k === "domicilio" ? "md:col-span-2" : ""}`}>
              <span className="text-sm font-medium text-carbon">{etiqueta}</span>
              <input name={k} defaultValue={r?.[k] ?? ""} required={k !== "domicilio"} className="campo mt-1" />
            </label>
          ))}
          <label className="block">
            <span className="text-sm font-medium text-carbon">Vigente desde</span>
            <input type="date" name="vigencia" defaultValue={r?.vigencia ?? ""} className="campo mt-1" />
          </label>
        </div>
        <button className="btn-primario !min-h-11 text-sm">Guardar datos</button>
      </form>
    </div>
  );
}
