export type Opcion = { valor: string; etiqueta: string };

export type TipoPregunta = "unica" | "multiple" | "likert" | "abierta" | "contacto";

export type CampoContacto = {
  clave: string;
  etiqueta: string;
  tipo: "text" | "email" | "tel" | "opciones";
  autocomplete?: string;
  obligatorio?: boolean;
  /** Solo para tipo "opciones": lista de opciones (selección única). */
  opciones?: string[];
  /** Ocupa media fila (p. ej., nombres y apellidos lado a lado). */
  mitad?: boolean;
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
    /** Tema de análisis (agrupa respuestas abiertas en el informe). */
    tema?: string;
    /** Contacto: los campos solo se muestran/guardan si la persona autoriza primero. */
    requiereAutorizacion?: boolean;
  };
};

export type Seccion = { id: string; titulo: string; mostrarPropuesta?: boolean; indicacion?: string };

export type Criterio =
  | { tipo: "pctAlto"; codigo: string; umbral: number; texto: string }
  | { tipo: "positivas"; codigo: string; umbral: number; texto: string }
  | { tipo: "opcionMax"; codigo: string; valor: string; umbral: number; texto: string }
  | { tipo: "minRespuestas"; umbral: number; texto: string };

export type Institucional = {
  razonSocial: string;
  nit: string;
  firmante: string;
  cargo: string;
  correo: string;
  telefono: string;
  politica?: string;
};

export type ContenidoEncuesta = {
  version?: number;
  /** "graficas" (preguntas cerradas, por defecto) o "mentoria" (5 diapositivas de la bitácora). */
  informe?: "graficas" | "mentoria";
  institucional?: Institucional;
  intro?: string[];
  marca: string;
  /** Logotipo: versión a color (fondos claros) y blanca (fondos oscuros). */
  logo?: { color: string; blanco: string };
  lema?: string;
  titulo: string;
  subtitulo?: string;
  duracion?: string;
  quienes?: string;
  busca?: string;
  propuesta?: string;
  promesa?: string;
  cierre: string;
  /** Título de la pantalla final (por defecto "¡Gracias!"). */
  cierreTitulo?: string;
  /** Firma bajo el mensaje final; admite saltos de línea. */
  cierreFirma?: string;
  privacidad: { responsable?: string; correo?: string; texto: string; consentimiento: string; consentimientoInfo?: string };
  secciones: Seccion[];
  whatsapp?: string;
  criterios?: Criterio[];
  /** Análisis de respuestas abiertas (tabulación). `temas` alimenta la diapositiva 4; el resto, la página de análisis. */
  analisis?: Analisis;
  /** Pantallazos reales del formulario para la presentación (rutas públicas). */
  capturas?: { portada?: string; datos?: string; preguntas?: string[] };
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
  propuesta_final?: string | null;
  propuesta_final_aportes?: string | null;
};

/** Respuestas del formulario: valor único, lista (múltiple), texto u objeto de contacto. */
export type Valor = string | string[] | Record<string, string>;
export type Respuestas = Record<string, Valor | undefined>;

/** Responsable del tratamiento de datos (lp06, clave 'responsable'). */
export type Responsable = {
  nombre: string;
  nombreComercial: string;
  nit: string;
  correo: string;
  telefono: string;
  domicilio?: string;
  /** Fecha de entrada en vigencia de la política (AAAA-MM-DD). */
  vigencia: string;
};

/** Fila de una tabulación: un tema, cuántas personas lo mencionan y en qué respuestas (orden de llegada). */
export type FilaAnalisis = { tema: string; n: number; ids: number[]; tipo?: "pend" | "nada"; nota?: string };

export type Analisis = {
  /** Fecha del análisis (AAAA-MM-DD). */
  fecha?: string;
  resumen?: { n: number; de: number; texto: string };
  notaPerfil?: string;
  temas: { tema: string; n: number }[];
  porPregunta?: { titulo: string; encabezado: string; nota?: string; filas: FilaAnalisis[] }[];
  recurrentes?: { tema: string; n: number; ids: number[]; tipo: "valoran" | "piden" }[];
  sugerencias?: { texto: string; ids: string }[];
  decisiones?: { conservar: { a: string; e: string }[]; ajustar: { a: string; e: string }[]; incorporar: { a: string; e: string }[] };
  preguntasGuia?: string[];
};
