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
      "Hola, soy {firmante}, {cargo}, una iniciativa que promueve el desarrollo de capacidades a través de la formación y el acompañamiento. Actualmente, buscamos fortalecer nuestros servicios para responder de manera más pertinente a las necesidades de las personas y organizaciones.",
      "A continuación, encontrarás nuestra propuesta de valor. Te invito a conocerla y compartir tu opinión con sinceridad, desde tu experiencia y perspectiva. Tus aportes nos ayudarán a identificar qué conservar, qué mejorar y qué incorporar para ofrecer soluciones acordes con tus necesidades. Gracias por ser parte de este proceso.",
    ],
    propuesta:
      "Emprendiendo Juntas diseña soluciones formativas institucionales para organizaciones públicas, privadas y gremiales que buscan fortalecer las capacidades empresariales, comunicativas y digitales de sus colaboradores, afiliados o beneficiarios, mediante programas prácticos, contextualizados y con acompañamiento cercano, que convierten el aprendizaje en herramientas aplicables, autonomía y avances verificables.",
    cierreTitulo: "¡Gracias por tu tiempo!",
    cierre: "Tus respuestas quedaron registradas. Tu experiencia nos ayudará a fortalecer nuestra propuesta de valor para brindarte un mejor servicio.",
    cierreFirma: "Con gratitud,\nLeidy Carolina Granados Celis\nCEO de Emprendiendo Juntas",
    privacidad: {
      texto:
        "De acuerdo con la Ley 1581 de 2012 de protección de datos personales, {razonSocial}, con NIT {nit}, tratará tus respuestas y tus datos de contacto para mejorar la propuesta de valor de Emprendiendo Juntas y hacer seguimiento a esta encuesta y, solo si marcas la casilla de novedades, para enviarte información sobre programas, servicios y eventos. Puedes conocer, actualizar y rectificar tus datos, solicitar prueba de tu autorización y pedir su revocación o la supresión de tus datos cuando proceda. Para ejercer estos derechos, comunícate con {correo} y {telefono}.{politica} Si citamos alguna respuesta, lo haremos sin datos que identifiquen a quien la escribió.",
      consentimiento: "Acepto la Política de tratamiento de datos personales y autorizo, conforme a la Ley 1581 de 2012, el tratamiento de mis respuestas y datos de contacto para esta encuesta y su seguimiento.",
      consentimientoInfo: "Autorizo el envío de información sobre programas, servicios y eventos de Emprendiendo Juntas.",
    },
    secciones: [
      { id: "contacto", titulo: "Tus datos de contacto" },
      {
        id: "validacion",
        titulo: "Tu opinión sobre nuestra propuesta de valor",
        mostrarPropuesta: true,
        indicacion: "Lee la propuesta y responde con base en tu experiencia. Por favor, no incluyas datos personales en tus respuestas.",
      },
    ],
    whatsapp:
      "Hola, ¿cómo estás? Te saluda Carolina Granados, de *Emprendiendo Juntas*.\n\nEstamos fortaleciendo nuestros servicios de formación y acompañamiento, y tu opinión es muy valiosa para nosotras. ¿Me ayudas respondiendo esta breve encuesta? Te tomará unos 5 minutos:\n\n{ENLACE}\n\n¡Muchas gracias por tu tiempo!",
  },
  preguntas: [
    {
      seccion: "contacto", codigo: "c_contacto", tipo: "contacto",
      enunciado: "Confirma tus datos para facilitar el seguimiento de esta encuesta.",
      config: {
        requiereAutorizacion: true,
        campos: [
          { clave: "nombres", etiqueta: "Nombres", tipo: "text", autocomplete: "given-name", obligatorio: true, mitad: true },
          { clave: "apellidos", etiqueta: "Apellidos", tipo: "text", autocomplete: "family-name", obligatorio: true, mitad: true },
          { clave: "organizacion", etiqueta: "Nombre del emprendimiento, empresa u organización", tipo: "text", autocomplete: "organization", obligatorio: true },
          {
            clave: "calidad",
            etiqueta: "¿Cuál de las siguientes opciones describe mejor tu perfil?",
            tipo: "opciones",
            obligatorio: true,
            opciones: [
              "Emprendedor(a)",
              "Representante de una organización pública",
              "Representante de una organización privada",
              "Representante de una organización gremial",
              "Otro",
            ],
          },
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
