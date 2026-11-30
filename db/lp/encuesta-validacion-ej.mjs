// Encuesta de validación de propuesta de valor — Emprendiendo Juntas (Bitácora 3/4)
// Fuente: doc/Mark Down para desarrollo bitácora 4.md + ajustes aprobados (doc/2026-11-29-encuesta-admin-design.md)

const op = (...etiquetas) =>
  etiquetas.map((etiqueta, i) => ({ valor: `o${i + 1}`, etiqueta }));

const likert = (...etiquetas) =>
  etiquetas.map((etiqueta, i) => ({ valor: String(i + 1), etiqueta }));

export const encuesta = {
  codigo: "validacion-ej-2026",
  slug: "validacion-ej-4pjuj2p",
  titulo: "Validación de propuesta de valor — Emprendiendo Juntas",
  descripcion: "Bitácora CamaCUN Avanzado (CUNBRE). Meta: mínimo 20 respuestas antes del 2 de diciembre de 2026.",
  estado: "abierta",
  contenido: {
    marca: "Emprendiendo Juntas",
    lema: "Emprendiendo y aprendiendo, juntas.",
    titulo: "Ayúdanos a validar una solución formativa para fortalecer emprendimientos y comunidades",
    subtitulo:
      "En Emprendiendo Juntas estamos diseñando programas prácticos para que organizaciones puedan fortalecer las capacidades empresariales, comunicativas y digitales de sus públicos. Tu opinión nos ayudará a mejorar esta propuesta.",
    duracion: "Menos de 7 minutos · Puedes responder de forma anónima",
    quienes:
      "Emprendiendo Juntas es una comunidad de mujeres emprendedoras que promueve formación práctica, acompañamiento cercano, apropiación digital, comunicación estratégica y redes de apoyo para fortalecer negocios y capacidades. Nuestro propósito es que más mujeres aprendan, emprendan y crezcan acompañadas.",
    busca:
      "Esta encuesta nos permitirá identificar si la propuesta es clara, si responde a necesidades reales, qué tan relevante resulta para organizaciones y emprendedoras, y qué ajustes deberíamos realizar antes de consolidarla.",
    propuesta:
      "Emprendiendo Juntas diseña soluciones formativas institucionales para organizaciones públicas, privadas y gremiales que buscan fortalecer las capacidades empresariales, comunicativas y digitales de sus colaboradores, afiliados o beneficiarios, mediante programas prácticos, contextualizados y con acompañamiento cercano, que convierten el aprendizaje en herramientas aplicables, autonomía y avances verificables.",
    promesa: "Convertimos la formación en capacidades reales.",
    cierre:
      "Gracias por ayudarnos a construir una propuesta más pertinente, cercana y útil para fortalecer emprendimientos, comunidades y procesos de aprendizaje.",
    privacidad: {
      responsable: "Emprendiendo Juntas",
      correo: "info@emprendiendojuntas.com",
      texto:
        "La información recolectada será utilizada exclusivamente por Emprendiendo Juntas para validar y mejorar su propuesta de valor, identificar necesidades de formación y contactar únicamente a quienes autoricen recibir más información. Tus respuestas podrán analizarse de forma agregada y no se publicarán datos personales sin autorización. En cumplimiento de la Ley 1581 de 2012, puedes conocer, actualizar, rectificar o solicitar la supresión de tus datos escribiendo a info@emprendiendojuntas.com.",
      consentimiento:
        "Autorizo a Emprendiendo Juntas a tratar mis datos según el aviso de privacidad y a contactarme.",
    },
    secciones: [
      { id: "perfil", titulo: "Tu perfil" },
      { id: "necesidades", titulo: "Necesidades y problema" },
      { id: "propuesta", titulo: "La propuesta", mostrarPropuesta: true },
      { id: "interes", titulo: "Interés y formatos" },
      { id: "opinion", titulo: "Tu opinión" },
      { id: "contacto", titulo: "Contacto (opcional)" },
    ],
    criterios: [
      { tipo: "pctAlto", codigo: "p05_claridad", umbral: 50, texto: "La mayoría califica la claridad con 4 o 5" },
      { tipo: "pctAlto", codigo: "p06_relevancia", umbral: 50, texto: "La mayoría califica la relevancia con 4 o 5" },
      { tipo: "positivas", codigo: "p09_interes", umbral: 0, texto: "Hay interés explícito en conocer más, conversar o recomendar" },
      { tipo: "opcionMax", codigo: "p07_diferencial", valor: "o7", umbral: 25, texto: "El diferencial se percibe (menos del 25% dice no percibirlo)" },
      { tipo: "minRespuestas", umbral: 20, texto: "Se alcanzó el mínimo de 20 respuestas" },
    ],
    whatsapp:
      "Hola, estoy validando la propuesta de valor de *Emprendiendo Juntas*, una comunidad que diseña programas formativos para fortalecer capacidades empresariales, comunicativas y digitales en mujeres emprendedoras y comunidades.\n\nTu opinión me ayudaría mucho a mejorar esta propuesta y hacerla más pertinente para organizaciones y emprendedoras.\n\nLa encuesta toma menos de 7 minutos:\n\n{ENLACE}\n\n¡Gracias por apoyar este proceso!",
  },
  preguntas: [
    {
      seccion: "perfil", codigo: "p01_perfil", tipo: "unica", obligatoria: true, permite_otro: true,
      enunciado: "¿Cuál de las siguientes opciones describe mejor tu perfil?",
      opciones: op(
        "Represento una organización pública.",
        "Represento una organización privada.",
        "Represento una asociación, gremio o corporación.",
        "Represento una institución educativa.",
        "Soy emprendedora o empresaria.",
        "Soy mentor/a, consultor/a o aliado/a del ecosistema emprendedor.",
        "Otro.",
      ),
    },
    {
      seccion: "perfil", codigo: "p02_relacion", tipo: "multiple",
      enunciado: "¿Qué relación tienes con procesos de formación, emprendimiento o fortalecimiento de capacidades?",
      ayuda: "Puedes elegir varias.",
      opciones: op(
        "Diseño o contrato programas de formación.",
        "Acompaño emprendedores o unidades productivas.",
        "Participo en programas de emprendimiento.",
        "Trabajo con comunidades o beneficiarios.",
        "Busco fortalecer mi propio negocio.",
        "Recomiendo programas o aliados.",
        "Ninguna de las anteriores.",
      ),
      config: { excluyente: "o7" },
    },
    {
      seccion: "necesidades", codigo: "p03_necesidades", tipo: "multiple", permite_otro: true,
      enunciado: "¿Cuáles de estas necesidades consideras más importantes en procesos de formación para emprendedores o comunidades?",
      ayuda: "Puedes elegir varias.",
      opciones: op(
        "Formación práctica y aplicable.",
        "Comunicación y posicionamiento de negocios.",
        "Uso de herramientas digitales.",
        "Acompañamiento después de los talleres.",
        "Metodologías adaptadas al nivel de los participantes.",
        "Evidencias o resultados de aprendizaje.",
        "Fortalecimiento de la autonomía.",
        "Redes de apoyo y colaboración.",
        "Otra.",
      ),
    },
    {
      seccion: "necesidades", codigo: "p04_problema", tipo: "likert", obligatoria: true,
      enunciado: "¿Qué tan de acuerdo estás con esta afirmación?",
      ayuda: "“Muchas capacitaciones son generales y no siempre se traducen en acciones concretas para los participantes.”",
      opciones: likert(
        "Totalmente en desacuerdo", "En desacuerdo", "Ni de acuerdo ni en desacuerdo", "De acuerdo", "Totalmente de acuerdo",
      ),
    },
    {
      seccion: "propuesta", codigo: "p05_claridad", tipo: "likert", obligatoria: true,
      enunciado: "Después de leer la propuesta de Emprendiendo Juntas, ¿qué tan clara te parece?",
      opciones: likert("Nada clara", "Poco clara", "Medianamente clara", "Clara", "Muy clara"),
    },
    {
      seccion: "propuesta", codigo: "p06_relevancia", tipo: "likert", obligatoria: true,
      enunciado: "¿Qué tan relevante consideras una solución formativa que combine formación empresarial, comunicación, apropiación digital y acompañamiento cercano?",
      opciones: likert("Nada relevante", "Poco relevante", "Medianamente relevante", "Relevante", "Muy relevante"),
    },
    {
      seccion: "propuesta", codigo: "p07_diferencial", tipo: "unica", obligatoria: true,
      enunciado: "¿Cuál elemento te parece más diferencial en esta propuesta?",
      opciones: op(
        "Formación práctica y contextualizada.",
        "Acompañamiento cercano.",
        "Integración de comunicación, empresa y tecnología.",
        "Enfoque en mujeres emprendedoras.",
        "Seguimiento del aprendizaje.",
        "Comunidad y redes de apoyo.",
        "No percibo un diferencial claro.",
      ),
    },
    {
      seccion: "propuesta", codigo: "p08_utilidad", tipo: "likert",
      enunciado: "Si representas o conoces una organización, ¿qué tan útil sería una solución como esta para fortalecer a sus públicos, afiliados, colaboradores o beneficiarios?",
      opciones: [
        ...likert("Nada útil", "Poco útil", "Medianamente útil", "Útil", "Muy útil"),
        { valor: "na", etiqueta: "No aplica" },
      ],
    },
    {
      seccion: "interes", codigo: "p09_interes", tipo: "unica", obligatoria: true,
      enunciado: "¿Te interesaría conocer más sobre los programas formativos de Emprendiendo Juntas?",
      opciones: [
        { valor: "o1", etiqueta: "Sí, me gustaría recibir más información." },
        { valor: "o2", etiqueta: "Sí, me gustaría agendar una conversación." },
        { valor: "o6", etiqueta: "Sí, la recomendaría a una organización o persona." },
        { valor: "o3", etiqueta: "Tal vez, dependiendo del alcance y costo." },
        { valor: "o4", etiqueta: "No por ahora." },
        { valor: "o5", etiqueta: "No aplica." },
      ],
      config: { positivas: ["o1", "o2", "o6"] },
    },
    {
      seccion: "interes", codigo: "p10_formatos", tipo: "multiple", permite_otro: true,
      enunciado: "¿Qué formatos considerarías más adecuados para este tipo de formación?",
      ayuda: "Puedes elegir varios.",
      opciones: op(
        "Talleres presenciales.",
        "Talleres virtuales.",
        "Bootcamps intensivos.",
        "Mentorías personalizadas.",
        "Programas institucionales por cohortes.",
        "Acompañamiento por WhatsApp u otra comunidad digital.",
        "Recursos grabados o descargables.",
        "Otro.",
      ),
    },
    {
      seccion: "interes", codigo: "p11_evidencias", tipo: "multiple", permite_otro: true,
      enunciado: "¿Qué evidencias de aprendizaje o resultados esperarías ver al finalizar un programa de este tipo?",
      ayuda: "Puedes elegir varias.",
      opciones: op(
        "Diagnóstico inicial de participantes.",
        "Entregables prácticos realizados durante la formación.",
        "Plan de acción individual.",
        "Informe de resultados para la organización.",
        "Seguimiento posterior.",
        "Testimonios de participantes.",
        "Indicadores de asistencia y participación.",
        "Avances en comunicación, ventas o presencia digital.",
        "Otro.",
      ),
    },
    {
      seccion: "opinion", codigo: "p12_mejora", tipo: "abierta",
      enunciado: "¿Qué mejorarías, ajustarías o agregarías a esta propuesta para que resulte más útil para organizaciones o emprendedoras?",
    },
    {
      seccion: "opinion", codigo: "p13_reto", tipo: "abierta",
      enunciado: "Desde tu experiencia, ¿cuál es el principal reto que enfrentan las personas emprendedoras al intentar fortalecer, comunicar o digitalizar sus negocios?",
    },
    {
      seccion: "contacto", codigo: "p14_contacto", tipo: "contacto",
      enunciado: "Si deseas que te contactemos para ampliar información, déjanos tus datos.",
      ayuda: "Todos los campos son opcionales.",
      config: {
        campos: [
          { clave: "nombre", etiqueta: "Nombre", tipo: "text", autocomplete: "name" },
          { clave: "organizacion", etiqueta: "Organización o emprendimiento", tipo: "text", autocomplete: "organization" },
          { clave: "ciudad", etiqueta: "Ciudad", tipo: "text", autocomplete: "address-level2" },
          { clave: "correo", etiqueta: "Correo electrónico", tipo: "email", autocomplete: "email" },
          { clave: "whatsapp", etiqueta: "WhatsApp", tipo: "tel", autocomplete: "tel" },
        ],
      },
    },
  ],
};
