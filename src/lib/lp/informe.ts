// Datos del informe de resultados (genérico para cualquier encuesta). NUNCA incluye datos de contacto.
import type { ContenidoEncuesta, Criterio, Pregunta, Respuestas } from "./tipos";
import { claveOtro, valorOtro } from "./validar";

type Fila = { created_at: string; datos: Respuestas; autoriza_contacto: boolean | null };

export type ItemRanking = { etiqueta: string; n: number; pct: number; esOtro?: boolean };

export type BloquePregunta =
  | { tipo: "ranking"; n: number; codigo: string; enunciado: string; total: number; multiple: boolean; items: ItemRanking[]; otros: string[] }
  | { tipo: "escala"; n: number; codigo: string; enunciado: string; ayuda: string | null; total: number; promedio: number | null; pctAlto: number | null; niveles: { etiqueta: string; n: number; pct: number }[]; noAplica: number }
  | { tipo: "abierta"; n: number; codigo: string; enunciado: string; textos: string[] };

export type EstadoCriterio = { texto: string; ok: boolean | null; valor: string };

export type Diapositiva = { id: string; titulo: string; bloques: BloquePregunta[]; propuesta?: { texto: string; promesa?: string } };

export type Informe = {
  marca: string;
  titulo: string;
  promesa?: string;
  total: number;
  desde: string | null;
  hasta: string | null;
  porDia: { dia: string; n: number }[];
  criterios: EstadoCriterio[];
  veredicto: "validada" | "ajustar" | "pendiente";
  diapositivas: Diapositiva[];
};

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

function bloque(p: Pregunta, n: number, filas: Fila[]): BloquePregunta | null {
  if (p.tipo === "contacto") return null;
  if (p.tipo === "abierta") {
    const textos = filas.map((f) => f.datos[p.codigo]).filter((v): v is string => typeof v === "string" && v.trim().length > 0);
    return { tipo: "abierta", n, codigo: p.codigo, enunciado: p.enunciado, textos };
  }
  const respondieron = filas.filter((f) => {
    const v = f.datos[p.codigo];
    return Array.isArray(v) ? v.length > 0 : typeof v === "string" && v !== "";
  });
  if (p.tipo === "likert") {
    const niveles = p.opciones.filter((o) => o.valor !== "na");
    const validas = respondieron.filter((f) => f.datos[p.codigo] !== "na");
    const nums = validas.map((f) => Number(f.datos[p.codigo])).filter((x) => !Number.isNaN(x));
    return {
      tipo: "escala",
      n,
      codigo: p.codigo,
      enunciado: p.enunciado,
      ayuda: p.ayuda,
      total: validas.length,
      promedio: nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null,
      pctAlto: nums.length ? pct(nums.filter((x) => x >= 4).length, nums.length) : null,
      niveles: niveles.map((o) => {
        const c = validas.filter((f) => f.datos[p.codigo] === o.valor).length;
        return { etiqueta: o.etiqueta, n: c, pct: pct(c, validas.length) };
      }),
      noAplica: respondieron.length - validas.length,
    };
  }
  const otro = valorOtro(p);
  const items = p.opciones
    .map((o) => {
      const c = respondieron.filter((f) => {
        const v = f.datos[p.codigo];
        return Array.isArray(v) ? v.includes(o.valor) : v === o.valor;
      }).length;
      return { etiqueta: o.etiqueta.replace(/\.$/, ""), n: c, pct: pct(c, respondieron.length), esOtro: o.valor === otro };
    })
    .sort((a, b) => b.n - a.n || Number(!!a.esOtro) - Number(!!b.esOtro));
  const otros = filas
    .map((f) => f.datos[claveOtro(p.codigo)])
    .filter((v): v is string => typeof v === "string" && v.length > 0);
  return { tipo: "ranking", n, codigo: p.codigo, enunciado: p.enunciado, total: respondieron.length, multiple: p.tipo === "multiple", items, otros };
}

export function evaluarCriterios(criterios: Criterio[] | undefined, preguntas: Pregunta[], filas: Fila[]): EstadoCriterio[] {
  return (criterios ?? []).map((c) => {
    if (c.tipo === "minRespuestas") return { texto: c.texto, ok: filas.length >= c.umbral, valor: `${filas.length}/${c.umbral}` };
    const p = preguntas.find((x) => x.codigo === c.codigo);
    const resp = filas.map((f) => f.datos[c.codigo]).filter((v) => v !== undefined && v !== "" && v !== "na");
    if (!p || !resp.length) return { texto: c.texto, ok: null, valor: "sin datos" };
    if (c.tipo === "pctAlto") {
      const v = pct(resp.filter((x) => Number(x) >= 4).length, resp.length);
      return { texto: c.texto, ok: v > c.umbral, valor: `${v}% califica 4–5` };
    }
    if (c.tipo === "positivas") {
      const pos = p.config.positivas ?? [];
      const v = pct(resp.filter((x) => pos.includes(x as string)).length, resp.length);
      return { texto: c.texto, ok: v > c.umbral, valor: `${v}% con interés` };
    }
    const v = pct(resp.filter((x) => (Array.isArray(x) ? x.includes(c.valor) : x === c.valor)).length, resp.length);
    return { texto: c.texto, ok: v < c.umbral, valor: `${v}% no lo percibe` };
  });
}

export function armarInforme(contenido: ContenidoEncuesta, preguntas: Pregunta[], filasDesc: Fila[]): Informe {
  const filas = [...filasDesc].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const numero = new Map(preguntas.map((p, i) => [p.codigo, i + 1]));

  const dias = new Map<string, number>();
  for (const f of filas) {
    const d = new Date(f.created_at).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
    dias.set(d, (dias.get(d) ?? 0) + 1);
  }
  const porDia: { dia: string; n: number }[] = [];
  if (filas.length) {
    const ini = new Date(`${[...dias.keys()][0]}T12:00:00`);
    const fin = new Date(`${[...dias.keys()].at(-1)}T12:00:00`);
    for (let d = ini; d <= fin; d = new Date(d.getTime() + 86_400_000)) {
      const k = d.toISOString().slice(0, 10);
      porDia.push({ dia: k, n: dias.get(k) ?? 0 });
    }
  }

  const criterios = evaluarCriterios(contenido.criterios, preguntas, filas);
  const evaluados = criterios.filter((c) => c.ok !== null);
  const veredicto = !evaluados.length || evaluados.length < criterios.length
    ? "pendiente"
    : evaluados.every((c) => c.ok)
      ? "validada"
      : "ajustar";

  const diapositivas: Diapositiva[] = contenido.secciones
    .map((s) => ({
      id: s.id,
      titulo: s.titulo,
      propuesta: s.mostrarPropuesta && contenido.propuesta ? { texto: contenido.propuesta, promesa: contenido.promesa } : undefined,
      bloques: preguntas
        .filter((p) => p.seccion === s.id)
        .map((p) => bloque(p, numero.get(p.codigo)!, filas))
        .filter((b): b is BloquePregunta => !!b),
    }))
    .filter((d) => d.bloques.length);

  return {
    marca: contenido.marca,
    titulo: contenido.titulo,
    promesa: contenido.promesa,
    total: filas.length,
    desde: filas[0]?.created_at ?? null,
    hasta: filas.at(-1)?.created_at ?? null,
    porDia,
    criterios,
    veredicto,
    diapositivas,
  };
}

/* ===== Informe "mentoria" (5 diapositivas de la bitácora) ===== */
import type { Encuesta } from "./tipos";
import type { DatosMentoria } from "@/components/lp/InformeMentoria";
import { resolverContenido } from "./plantilla";

const MOTIVOS: Record<string, string> = { prueba: "pruebas", duplicado: "duplicados", no_cliente: "no clientes", otro: "otros" };

export function armarMentoria(
  encuesta: Encuesta,
  preguntas: Pregunta[],
  filas: { created_at: string; valida: boolean; motivo_invalida: string | null; id: string; datos?: Respuestas }[],
  destacados: { pregunta_codigo: string; extracto: string; explicacion: string }[],
  base: string,
): DatosMentoria {
  const c = resolverContenido(encuesta.contenido);
  const validas = filas.filter((f) => f.valida).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const excl = new Map<string, number>();
  for (const f of filas) if (!f.valida) excl.set(f.motivo_invalida ?? "otro", (excl.get(f.motivo_invalida ?? "otro") ?? 0) + 1);

  const dias = new Map<string, number>();
  for (const f of validas) {
    const d = new Date(f.created_at).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
    dias.set(d, (dias.get(d) ?? 0) + 1);
  }
  const porDia: { dia: string; n: number }[] = [];
  const ks = [...dias.keys()];
  if (ks.length) {
    for (let d = new Date(`${ks[0]}T12:00:00`); d <= new Date(`${ks.at(-1)}T12:00:00`); d = new Date(d.getTime() + 86_400_000)) {
      const k = d.toISOString().slice(0, 10);
      porDia.push({ dia: k, n: dias.get(k) ?? 0 });
    }
  }
  const tema = (codigo: string) => preguntas.find((p) => p.codigo === codigo)?.config.tema ?? "";
  // Perfil (selección única del bloque de contacto): solo conteos agregados, nunca datos personales.
  const contacto = preguntas.find((p) => p.tipo === "contacto");
  const campoPerfil = contacto?.config.campos?.find((x) => x.tipo === "opciones");
  const sectores = campoPerfil
    ? (campoPerfil.opciones ?? [])
        .map((o) => ({
          etiqueta: o,
          n: validas.filter((f) => (f.datos?.[contacto!.codigo] as Record<string, string> | undefined)?.[campoPerfil.clave] === o).length,
        }))
        .filter((x) => x.n > 0)
        .sort((a, b) => b.n - a.n)
    : [];
  const seccion = c.secciones.find((s) => s.mostrarPropuesta);

  return {
    marca: c.marca,
    logo: c.logo?.blanco,
    titulo: c.titulo,
    nit: c.institucional?.nit,
    intro: c.intro ?? [],
    firmante: c.institucional ? { nombre: c.institucional.firmante, cargo: c.institucional.cargo } : undefined,
    propuesta: c.propuesta ?? "",
    indicacion: seccion?.indicacion,
    preguntas: preguntas.filter((p) => p.tipo === "abierta").map((p) => ({ tema: p.config.tema ?? "", enunciado: p.enunciado })),
    enlace: `${base}/e/${encuesta.slug}`,
    diligenciaron: filas.length,
    validas: validas.length,
    meta: 20,
    excluidas: [...excl].map(([m, n]) => ({ motivo: MOTIVOS[m] ?? m, n })),
    porDia,
    destacados: destacados.map((d) => ({ tema: tema(d.pregunta_codigo), extracto: d.extracto, explicacion: d.explicacion })),
    sectores,
    temas: c.analisis?.temas ?? [],
    capturas: c.capturas,
    propuestaFinal: encuesta.propuesta_final ?? null,
    aportesFinal: encuesta.propuesta_final_aportes ?? null,
  };
}
