import type { ContenidoEncuesta } from "./tipos";

/** Reemplaza {firmante}, {cargo}, {razonSocial}, {nit}, {correo}, {telefono}, {politica} con los datos institucionales. */
export function rellenar(texto: string, c: ContenidoEncuesta): string {
  const inst = c.institucional;
  if (!inst) return texto;
  const valores: Record<string, string> = {
    firmante: inst.firmante,
    cargo: inst.cargo,
    razonSocial: inst.razonSocial,
    nit: inst.nit,
    correo: inst.correo,
    telefono: inst.telefono,
    politica: " Consulta la política de tratamiento de datos personales en el enlace de abajo.",
  };
  return texto.replace(/\{(\w+)\}/g, (m, k) => (k in valores ? valores[k] : m));
}

/** Datos institucionales que aún tienen marcadores [por confirmar]. */
export function pendientesInstitucionales(c: ContenidoEncuesta): string[] {
  const inst = c.institucional;
  if (!inst) return [];
  const nombres: Record<string, string> = {
    razonSocial: "Razón social",
    nit: "NIT",
    firmante: "Nombre de quien firma",
    cargo: "Cargo",
    correo: "Correo oficial",
    telefono: "Teléfono oficial",
  };
  return Object.entries(nombres)
    .filter(([k]) => {
      const v = (inst as Record<string, string | undefined>)[k] ?? "";
      return !v.trim() || /\[.*\]/.test(v);
    })
    .map(([, n]) => n);
}

/** Copia del contenido con los textos ya rellenados (para mostrar a quien responde). */
export function resolverContenido(c: ContenidoEncuesta): ContenidoEncuesta {
  return {
    ...c,
    intro: c.intro?.map((t) => rellenar(t, c)),
    privacidad: {
      ...c.privacidad,
      texto: rellenar(c.privacidad.texto, c),
      consentimiento: rellenar(c.privacidad.consentimiento, c),
      consentimientoInfo: c.privacidad.consentimientoInfo ? rellenar(c.privacidad.consentimientoInfo, c) : undefined,
    },
  };
}
