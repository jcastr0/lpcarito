export type Opcion = { valor: string; etiqueta: string };

export type TipoPregunta = "unica" | "multiple" | "likert" | "abierta" | "contacto";

export type CampoContacto = {
  clave: string;
  etiqueta: string;
  tipo: "text" | "email" | "tel";
  autocomplete?: string;
};

export type Pregunta = {
  id: string;
  orden: number;
  seccion: string;
  codigo: string;
  tipo: TipoPregunta;
  enunciado: string;
  ayuda: string | null;
  opciones: Opcion[];
  obligatoria: boolean;
  permite_otro: boolean;
  config: {
    excluyente?: string;
    positivas?: string[];
    campos?: CampoContacto[];
  };
};

export type Seccion = { id: string; titulo: string; mostrarPropuesta?: boolean };

export type Criterio =
  | { tipo: "pctAlto"; codigo: string; umbral: number; texto: string }
  | { tipo: "positivas"; codigo: string; umbral: number; texto: string }
  | { tipo: "opcionMax"; codigo: string; valor: string; umbral: number; texto: string }
  | { tipo: "minRespuestas"; umbral: number; texto: string };

export type ContenidoEncuesta = {
  marca: string;
  lema?: string;
  titulo: string;
  subtitulo: string;
  duracion?: string;
  quienes?: string;
  busca?: string;
  propuesta?: string;
  promesa?: string;
  cierre: string;
  privacidad: { responsable: string; correo: string; texto: string; consentimiento: string };
  secciones: Seccion[];
  whatsapp?: string;
  criterios?: Criterio[];
};

export type EstadoEncuesta = "borrador" | "abierta" | "cerrada";

export type Encuesta = {
  id: string;
  codigo: string;
  slug: string;
  titulo: string;
  descripcion: string | null;
  contenido: ContenidoEncuesta;
  estado: EstadoEncuesta;
  created_at: string;
  informe_token?: string | null;
  informe_publico?: boolean;
};

/** Respuestas del formulario: valor único, lista (múltiple), texto u objeto de contacto. */
export type Valor = string | string[] | Record<string, string>;
export type Respuestas = Record<string, Valor | undefined>;
