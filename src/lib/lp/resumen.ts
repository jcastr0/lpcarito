import type { Pregunta, Respuestas } from "./tipos";
import { claveOtro, valorOtro } from "./validar";

export type FilaRespuesta = { id: string; created_at: string; datos: Respuestas; autoriza_contacto: boolean | null };

export type ResumenPregunta =
  | { p: Pregunta; tipo: "opciones"; total: number; conteos: { etiqueta: string; n: number; pct: number }[]; promedio?: number; pctAlto?: number; otros: string[] }
  | { p: Pregunta; tipo: "abierta"; textos: { fecha: string; texto: string }[] }
  | { p: Pregunta; tipo: "contacto"; total: number };

const etiquetaDe = (p: Pregunta, v: string) => p.opciones.find((o) => o.valor === v)?.etiqueta ?? v;

export function resumir(preguntas: Pregunta[], filas: FilaRespuesta[]): ResumenPregunta[] {
  return preguntas.map((p) => {
    if (p.tipo === "abierta") {
      return {
        p,
        tipo: "abierta",
        textos: filas
          .filter((f) => typeof f.datos[p.codigo] === "string")
          .map((f) => ({ fecha: f.created_at, texto: f.datos[p.codigo] as string })),
      };
    }
    if (p.tipo === "contacto") {
      return { p, tipo: "contacto", total: filas.filter((f) => f.datos[p.codigo]).length };
    }
    const cuenta = new Map(p.opciones.map((o) => [o.valor, 0]));
    let total = 0;
    const numeros: number[] = [];
    const otros: string[] = [];
    for (const f of filas) {
      const v = f.datos[p.codigo];
      const lista = Array.isArray(v) ? v : typeof v === "string" ? [v] : [];
      if (!lista.length) continue;
      total++;
      for (const x of lista) {
        cuenta.set(x, (cuenta.get(x) ?? 0) + 1);
        if (p.tipo === "likert" && /^\d$/.test(x)) numeros.push(Number(x));
      }
      const o = f.datos[claveOtro(p.codigo)];
      if (typeof o === "string" && o) otros.push(o);
    }
    const conteos = p.opciones.map((o) => {
      const n = cuenta.get(o.valor) ?? 0;
      return { etiqueta: o.etiqueta, n, pct: total ? Math.round((n / total) * 100) : 0 };
    });
    const res: ResumenPregunta = { p, tipo: "opciones", total, conteos, otros };
    if (numeros.length) {
      res.promedio = numeros.reduce((a, b) => a + b, 0) / numeros.length;
      res.pctAlto = Math.round((numeros.filter((n) => n >= 4).length / numeros.length) * 100);
    }
    if (p.config.positivas?.length && total) {
      const pos = filas.filter((f) => p.config.positivas!.includes(f.datos[p.codigo] as string)).length;
      res.pctAlto = Math.round((pos / total) * 100);
    }
    return res;
  });
}

/** Texto legible de una respuesta para tabla/CSV. */
export function textoRespuesta(p: Pregunta, datos: Respuestas): string {
  const v = datos[p.codigo];
  if (v === undefined) return "";
  const otro = valorOtro(p);
  const extra = datos[claveOtro(p.codigo)];
  const fmt = (x: string) => (x === otro && typeof extra === "string" && extra ? `${etiquetaDe(p, x)} (${extra})` : etiquetaDe(p, x));
  if (Array.isArray(v)) return v.map(fmt).join("; ");
  if (typeof v === "string") return p.tipo === "abierta" ? v : fmt(v);
  return "";
}
