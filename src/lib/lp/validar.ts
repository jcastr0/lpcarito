// Validación compartida entre el formulario (cliente) y el servidor.
import type { Pregunta, Respuestas } from "./tipos";

export const MAX_ABIERTA = 2000;
export const MAX_OTRO = 200;
export const MAX_CONTACTO = 200;

/** Clave donde se guarda el texto de "Otro/Otra" de una pregunta. */
export const claveOtro = (codigo: string) => `${codigo}__otro`;

/** Si la pregunta permite "Otro", es su última opción. */
export function valorOtro(p: Pregunta): string | undefined {
  return p.permite_otro ? p.opciones[p.opciones.length - 1]?.valor : undefined;
}

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function hayContacto(p: Pregunta, r: Respuestas): boolean {
  const v = r[p.codigo];
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  return Object.values(v).some((x) => texto(x).length > 0);
}

/** Clave del primer campo de contacto que impide continuar (para llevar el cursor ahí). */
export function campoConFalla(p: Pregunta, r: Respuestas): string | null {
  const v = r[p.codigo];
  const obj = (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, string>;
  for (const c of p.config.campos ?? []) {
    const t = texto(obj[c.clave]);
    if (c.obligatorio && !t) return c.clave;
    if (t && c.tipo === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return c.clave;
    if (t && c.tipo === "tel") {
      const d = t.replace(/\D/g, "").length;
      if (d < 7 || d > 15) return c.clave;
    }
    if (t && c.tipo === "opciones" && !(c.opciones ?? []).includes(t)) return c.clave;
  }
  return null;
}

/** Devuelve el mensaje de error de una pregunta o null si está bien. */
export function errorPregunta(p: Pregunta, r: Respuestas, autoriza?: boolean): string | null {
  const v = r[p.codigo];
  const validos = new Set(p.opciones.map((o) => o.valor));
  const otro = valorOtro(p);

  switch (p.tipo) {
    case "unica":
    case "likert": {
      if (v === undefined || v === "") return p.obligatoria ? "Elige una opción para continuar." : null;
      if (typeof v !== "string" || !validos.has(v)) return "Opción no válida.";
      if (otro && v === otro && texto(r[claveOtro(p.codigo)]).length > MAX_OTRO) return "Texto demasiado largo.";
      return null;
    }
    case "multiple": {
      const lista = Array.isArray(v) ? v : [];
      if (!lista.length) return p.obligatoria ? "Elige al menos una opción." : null;
      if (lista.some((x) => !validos.has(x))) return "Opción no válida.";
      if (otro && lista.includes(otro) && texto(r[claveOtro(p.codigo)]).length > MAX_OTRO) return "Texto demasiado largo.";
      return null;
    }
    case "abierta": {
      const t = texto(v);
      if (!t) return p.obligatoria ? "Esta respuesta es obligatoria." : null;
      if (t.length > MAX_ABIERTA) return `Máximo ${MAX_ABIERTA} caracteres.`;
      return null;
    }
    case "contacto": {
      const campos = p.config.campos ?? [];
      const obligatorios = campos.filter((c) => c.obligatorio);
      if (p.config.requiereAutorizacion && !autoriza) {
        return obligatorios.length ? "Para continuar, acepta la Política de tratamiento de datos." : null;
      }
      const obj = (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, string>;
      const faltan = obligatorios.filter((c) => !texto(obj[c.clave])).map((c) => c.etiqueta);
      if (faltan.length) return `Completa los campos obligatorios: ${faltan.join(", ")}.`;
      if (!hayContacto(p, r)) return null;
      for (const c of p.config.campos ?? []) {
        if (texto(obj[c.clave]).length > MAX_CONTACTO) return `${c.etiqueta}: demasiado largo.`;
      }
      const correo = texto(obj.correo);
      if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return "Revisa el correo electrónico.";
      for (const c of campos) {
        if (c.tipo === "opciones" && texto(obj[c.clave]) && !(c.opciones ?? []).includes(texto(obj[c.clave]))) return `${c.etiqueta}: opción no válida.`;
      }
      const telefono = campos.find((c) => c.tipo === "tel");
      if (telefono && texto(obj[telefono.clave])) {
        const digitos = texto(obj[telefono.clave]).replace(/\D/g, "").length;
        if (digitos < 7 || digitos > 15) return `Revisa el ${telefono.etiqueta.charAt(0).toLowerCase()}${telefono.etiqueta.slice(1)}.`;
      }
      if (!autoriza) return "Para dejar tus datos, marca la autorización de tratamiento de datos.";
      return null;
    }
  }
}

/** Limpia y valida todas las respuestas en el servidor. */
export function limpiarRespuestas(
  preguntas: Pregunta[],
  r: Respuestas,
  autoriza: boolean,
): { ok: true; datos: Respuestas; autoriza: boolean | null } | { ok: false; error: string; codigo: string } {
  const datos: Respuestas = {};
  let conContacto = false;

  for (const p of preguntas) {
    const err = errorPregunta(p, r, autoriza);
    if (err) return { ok: false, error: err, codigo: p.codigo };

    const v = r[p.codigo];
    const otro = valorOtro(p);
    if (p.tipo === "unica" || p.tipo === "likert") {
      if (typeof v === "string" && v) datos[p.codigo] = v;
      if (otro && v === otro && texto(r[claveOtro(p.codigo)])) datos[claveOtro(p.codigo)] = texto(r[claveOtro(p.codigo)]);
    } else if (p.tipo === "multiple") {
      let lista = Array.isArray(v) ? [...new Set(v)] : [];
      if (p.config.excluyente && lista.includes(p.config.excluyente)) lista = [p.config.excluyente];
      if (lista.length) datos[p.codigo] = lista;
      if (otro && lista.includes(otro) && texto(r[claveOtro(p.codigo)])) datos[claveOtro(p.codigo)] = texto(r[claveOtro(p.codigo)]);
    } else if (p.tipo === "abierta") {
      if (texto(v)) datos[p.codigo] = texto(v);
    } else if (p.tipo === "contacto" && hayContacto(p, r) && (!p.config.requiereAutorizacion || autoriza)) {
      conContacto = true;
      const obj = v as Record<string, string>;
      const limpio: Record<string, string> = {};
      for (const c of p.config.campos ?? []) if (texto(obj[c.clave])) limpio[c.clave] = texto(obj[c.clave]);
      datos[p.codigo] = limpio;
    }
  }
  return { ok: true, datos, autoriza: conContacto ? autoriza : null };
}
