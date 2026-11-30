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
      "Apreciados clientes e interesados, mi nombre es {firmante}, {cargo}. Estamos desarrollando un proceso de mejora para fortalecer nuestros servicios de formación y acompañamiento y ofrecer una mejor experiencia a las organizaciones y a las personas con las que trabajamos.",
      "A continuación les presentamos nuestra propuesta de valor. Les agradecemos que respondan las cinco preguntas con objetividad y que, cuando sea posible, compartan ejemplos de su experiencia. Sus aportes nos ayudarán a decidir qué conservar, qué ajustar y qué incorporar para brindar un mejor servicio.",
    ],
    propuesta:
      "Emprendiendo Juntas diseña soluciones formativas institucionales para organizaciones públicas, privadas y gremiales que buscan fortalecer las capacidades empresariales, comunicativas y digitales de sus colaboradores, afiliados o beneficiarios, mediante programas prácticos, contextualizados y con acompañamiento cercano, que convierten el aprendizaje en herramientas aplicables, autonomía y avances verificables.",
    cierre: "Gracias por compartir tu experiencia. Tu respuesta nos ayudará a mejorar la propuesta de valor y los programas de Emprendiendo Juntas.",
    privacidad: {
      texto:
        "{razonSocial}, identificado con NIT {nit}, tratará las respuestas para validar y mejorar la propuesta de valor de Emprendiendo Juntas. Si decides compartir tus datos de contacto, se usarán para el seguimiento de esta validación conforme a tu autorización. Puedes conocer, actualizar y rectificar tus datos, solicitar prueba de tu autorización y pedir su revocación o la supresión de tus datos cuando proceda. Para ejercer estos derechos, comunícate con {correo} y {telefono}.{politica} En la presentación se utilizarán extractos que protejan la identidad de quienes respondan.",
      consentimiento: "Autorizo a {razonSocial} a tratar mis datos de contacto para el seguimiento de esta validación, según el aviso anterior.",
      consentimientoInfo: "Además, autorizo recibir información futura sobre los programas y servicios de Emprendiendo Juntas (opcional).",
    },
    secciones: [
      {
        id: "validacion",
        titulo: "Cinco preguntas sobre la propuesta",
        mostrarPropuesta: true,
        indicacion: "Responde con base en tu experiencia. Evita incluir datos personales o información confidencial en tus comentarios.",
      },
      { id: "contacto", titulo: "Datos de contacto (opcional)" },
    ],
    whatsapp:
      "Hola, estoy validando la propuesta de valor de *Emprendiendo Juntas* con clientes y organizaciones con las que hemos trabajado.\n\nTu experiencia me ayudaría mucho a decidir qué conservar, qué ajustar y qué incorporar. Son cinco preguntas abiertas:\n\n{ENLACE}\n\n¡Gracias!",
  },
  preguntas: [
    { seccion: "validacion", codigo: "a1_comprension", tipo: "abierta", obligatoria: true, config: { tema: "Comprensión de la propuesta" },
      enunciado: "¿Qué entiendes que ofrece Emprendiendo Juntas y para quién está pensada esta propuesta?" },
    { seccion: "validacion", codigo: "a2_necesidad", tipo: "abierta", obligatoria: true, config: { tema: "Necesidades" },
      enunciado: "Desde tu experiencia, ¿qué necesidad concreta de formación o acompañamiento podría atender esta propuesta y por qué?" },
    { seccion: "validacion", codigo: "a3_valor", tipo: "abierta", obligatoria: true, config: { tema: "Valor percibido" },
      enunciado: "¿Qué parte de la propuesta te parece más valiosa o diferente frente a otras experiencias de formación que conoces, y por qué?" },
    { seccion: "validacion", codigo: "a4_cambios", tipo: "abierta", obligatoria: true, config: { tema: "Ajustes sugeridos" },
      enunciado: "¿Qué cambiarías en la propuesta para que responda mejor a tus necesidades o a las de tu organización?" },
    { seccion: "validacion", codigo: "a5_agregar", tipo: "abierta", obligatoria: true, config: { tema: "Ideas nuevas" },
      enunciado: "¿Qué agregarías al programa para mejorar la experiencia de quienes participan o ayudarles a aplicar lo aprendido?" },
    {
      seccion: "contacto", codigo: "c_contacto", tipo: "contacto",
      enunciado: "Si deseas que te contactemos para el seguimiento de esta validación, déjanos tus datos.",
      ayuda: "Todos los campos son opcionales. Puedes enviar tus respuestas sin dejar datos de contacto.",
      config: {
        requiereAutorizacion: true,
        campos: [
          { clave: "nombres", etiqueta: "Nombres", tipo: "text", autocomplete: "given-name" },
          { clave: "apellidos", etiqueta: "Apellidos", tipo: "text", autocomplete: "family-name" },
          { clave: "correo", etiqueta: "Correo electrónico", tipo: "email", autocomplete: "email" },
          { clave: "whatsapp", etiqueta: "Número de WhatsApp", tipo: "tel", autocomplete: "tel" },
        ],
      },
    },
  ],
};
