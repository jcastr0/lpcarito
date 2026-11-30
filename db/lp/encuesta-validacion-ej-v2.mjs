// Encuesta de validación — Emprendiendo Juntas, versión corregida (Bitácora 3, formato Google Forms)
// Fuente: doc/actividad_bitacora_3_google_forms_emprendiendo_juntas.md
// Los datos entre [corchetes] se confirman desde el panel (Datos institucionales) antes de abrir la encuesta.

export const encuestaV2 = {
  codigo: "validacion-ej-2026",
  titulo: "Validación de la propuesta de valor de Emprendiendo Juntas",
  descripcion: "Bitácora 3 · CamaCUN Avanzado (CUNBRE). Meta: al menos 20 respuestas válidas de clientes reales.",
  contenido: {
    version: 2,
    informe: "mentoria",
    marca: "Emprendiendo Juntas",
    logo: { color: "/lp/logo-ej.svg", blanco: "/lp/logo-ej-blanco.svg" },
    lema: "Emprendiendo y aprendiendo, juntas.",
    duracion: "Toma unos 5 minutos",
    titulo: "Validación de la propuesta de valor de Emprendiendo Juntas",
    institucional: {
      razonSocial: "[Nombre o razón social del responsable]",
      nit: "[NIT oficial confirmado]",
      firmante: "[nombre completo confirmado]",
      cargo: "CEO de Emprendiendo Juntas",
      correo: "[correo o dirección oficial]",
      telefono: "[teléfono oficial]",
      politica: "",
    },
    intro: [
      "Hola, soy {firmante}, {cargo}. Gracias por tomarte unos minutos para responder esta encuesta. Queremos fortalecer nuestros servicios de formación y acompañamiento para brindarte la mejor experiencia y generar un mayor impacto en el ecosistema emprendedor.",
      "Primero te pediremos tus datos de contacto y luego encontrarás nuestra propuesta de valor. Te invito a leerla y a responder con sinceridad, desde tu experiencia; si puedes, cuéntanos ejemplos. Tus aportes nos ayudarán a decidir qué conservar, qué ajustar y qué incorporar para servirte mejor.",
    ],
    propuesta:
      "Emprendiendo Juntas diseña soluciones formativas institucionales para organizaciones públicas, privadas y gremiales que buscan fortalecer las capacidades empresariales, comunicativas y digitales de sus colaboradores, afiliados o beneficiarios, mediante programas prácticos, contextualizados y con acompañamiento cercano, que convierten el aprendizaje en herramientas aplicables, autonomía y avances verificables.",
    cierreTitulo: "¡Gracias por tu tiempo!",
    cierre: "Tu experiencia nos ayuda a mejorar nuestra propuesta de valor para brindarte un mejor servicio y un mayor impacto en el ecosistema emprendedor.",
    cierreFirma: "Con cariño, Carolina Granados\nCEO de Emprendiendo Juntas",
    privacidad: {
      texto:
        "De acuerdo con la Ley 1581 de 2012 de protección de datos personales, {razonSocial}, con NIT {nit}, tratará tus respuestas y tus datos de contacto para mejorar la propuesta de valor de Emprendiendo Juntas y hacer seguimiento a esta encuesta y, solo si marcas la casilla de novedades, para enviarte información sobre programas, servicios y eventos. Puedes conocer, actualizar y rectificar tus datos, solicitar prueba de tu autorización y pedir su revocación o la supresión de tus datos cuando proceda. Para ejercer estos derechos, comunícate con {correo} y {telefono}.{politica} Si citamos alguna respuesta, lo haremos sin datos que identifiquen a quien la escribió.",
      consentimiento: "He leído y acepto la Política de tratamiento de datos personales de {razonSocial} y autorizo de manera previa, expresa e informada el tratamiento de mis respuestas y mis datos de contacto para esta encuesta y su seguimiento, conforme a la Ley 1581 de 2012.",
      consentimientoInfo: "Quiero recibir novedades sobre los programas, servicios y eventos de Emprendiendo Juntas.",
    },
    secciones: [
      {
        id: "contacto",
        titulo: "Tus datos de contacto",
        indicacion: "Así podremos conocerte y contactarte para el seguimiento de esta encuesta.",
      },
      {
        id: "validacion",
        titulo: "Tu opinión sobre nuestra propuesta de valor",
        mostrarPropuesta: true,
        indicacion: "Lee la propuesta y responde con tus propias palabras. No incluyas datos personales en estas respuestas.",
      },
    ],
    whatsapp:
      "Hola 👋 Soy Carolina Granados, de *Emprendiendo Juntas*.\n\nEstamos mejorando nuestros servicios de formación y acompañamiento, y tu opinión es muy valiosa para nosotras. ¿Me ayudas respondiendo esta encuesta? Son 5 preguntas sobre nuestra propuesta de valor y te toma unos minutos:\n\n{ENLACE}\n\n¡Mil gracias por tu tiempo! 💛",
  },
  preguntas: [
    {
      seccion: "contacto", codigo: "c_contacto", tipo: "contacto",
      enunciado: "Déjanos tus datos para mantenernos en contacto.",
      config: {
        requiereAutorizacion: true,
        campos: [
          { clave: "nombres", etiqueta: "Nombres", tipo: "text", autocomplete: "given-name", obligatorio: true },
          { clave: "apellidos", etiqueta: "Apellidos", tipo: "text", autocomplete: "family-name", obligatorio: true },
          { clave: "correo", etiqueta: "Correo electrónico", tipo: "email", autocomplete: "email" },
          { clave: "whatsapp", etiqueta: "Número de WhatsApp", tipo: "tel", autocomplete: "tel", obligatorio: true },
        ],
      },
    },
    { seccion: "validacion", codigo: "a1_comprension", tipo: "abierta", obligatoria: true, config: { tema: "Alineación con tu experiencia" },
      enunciado: "¿Consideras que esta propuesta de valor está alineada con brindarte la mejor experiencia y generar un impacto positivo en el ecosistema emprendedor? ¿Por qué?" },
    { seccion: "validacion", codigo: "a2_necesidad", tipo: "abierta", obligatoria: true, config: { tema: "Necesidades" },
      enunciado: "¿Qué necesidades tuyas o de tu organización atiende esta propuesta? ¿Hay alguna que todavía no cubra?" },
    { seccion: "validacion", codigo: "a3_valor", tipo: "abierta", obligatoria: true, config: { tema: "Lo más valioso" },
      enunciado: "¿Qué es lo que más valoras de esta propuesta o de tu experiencia con Emprendiendo Juntas?" },
    { seccion: "validacion", codigo: "a4_cambios", tipo: "abierta", obligatoria: true, config: { tema: "Lo que cambiarías" },
      enunciado: "¿Qué le cambiarías a nuestra propuesta de valor? Cuéntanos qué crees que no contribuye a brindarte una mejor experiencia." },
    { seccion: "validacion", codigo: "a5_agregar", tipo: "abierta", obligatoria: true, config: { tema: "Lo que incluirías" },
      enunciado: "¿Qué consideras que podríamos incluir en nuestra propuesta de valor para brindarte un mejor servicio, tener un mayor impacto y ofrecerte la mejor experiencia?" },

  ],
};
