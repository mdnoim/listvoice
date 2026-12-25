import type { Copy } from "./index";

export const es: Copy = {
  meta: {
    title: "Listvoice: anuncia tu casa hablando",
    description:
      "Concepto de una plataforma inmobiliaria de tarifa fija. Cuéntale a un representante de IA cómo es tu casa y mira cómo se escribe el anuncio.",
  },
  nav: {
    skip: "Ir al contenido",
    main: "Principal",
    how: "Cómo funciona",
    fee: "Tarifa fija",
    reps: "Representantes",
    languages: "English",
    faq: "Preguntas",
    login: "Entrar",
    menu: "Menú",
    close: "Cerrar",
    language: "Idioma",
  },
  cta: { voice: "Empezar con voz", type: "Prefiero escribir" },
  hero: {
    title: "Anuncia tu casa hablando.",
    lead: "Cuéntale a un representante de IA cómo es tu casa. Tus respuestas se convierten en un anuncio mientras hablas, por una sola tarifa fija.",
    you: "Tú",
    pause: "Pausar",
    play: "Ver",
    replay: "Repetir",
    sample: "Conversación de ejemplo",
    summary:
      "Conversación de ejemplo: Maya pregunta por la dirección, las habitaciones, el tamaño y el precio, y el anuncio se completa con cada respuesta.",
    fields: {
      address: "Dirección",
      type: "Tipo",
      beds: "Recámaras",
      baths: "Baños",
      sqft: "Pies²",
      price: "Precio",
    },
    values: {
      address: "418 Alder Lane",
      type: "Casa",
      beds: "3",
      baths: "2.5",
      sqft: "1,850",
      price: "$525,000",
    },
    script: [
      { who: "rep", parts: [{ text: "Hola, soy Maya. ¿Dónde está la casa?" }] },
      {
        who: "you",
        parts: [
          { text: "En 418 Alder Lane.", fills: "address" },
          { text: "Es una casa unifamiliar.", fills: "type" },
        ],
      },
      { who: "rep", parts: [{ text: "Qué bien. ¿Cuántas recámaras y baños?" }] },
      {
        who: "you",
        parts: [
          { text: "Tres recámaras,", fills: "beds" },
          { text: "dos baños y medio,", fills: "baths" },
          { text: "unos 1,850 pies cuadrados.", fills: "sqft" },
        ],
      },
      { who: "rep", parts: [{ text: "¿Y el precio que pides?" }] },
      {
        who: "you",
        parts: [{ text: "Quinientos veinticinco mil.", fills: "price" }],
      },
      { who: "rep", parts: [{ text: "Anotado. Tu anuncio ya va tomando forma." }] },
    ],
  },
  how: {
    title: "Habla, revisa, publica.",
    talk: {
      title: "Habla",
      body: "Tu representante cubre estos 13 puntos en el orden en que vayan saliendo. Salta uno, vuelve más tarde o contesta cuatro de una vez.",
      listLabel: "Lo que pregunta el representante",
      items: [
        "Dirección",
        "Tipo de propiedad",
        "Recámaras",
        "Baños",
        "Pies cuadrados",
        "Tamaño del lote",
        "Año de construcción",
        "Mejoras",
        "Estacionamiento",
        "HOA",
        "Lo mejor del vecindario",
        "Precio",
        "Fotos",
      ],
    },
    review: {
      title: "Revisa",
      body: "Cada respuesta llega a un campo que puedes editar. La descripción ya viene escrita. Cambia el tono, corrige una línea o empieza de nuevo.",
      toneLabel: "Tono de la descripción",
      tones: {
        warm: {
          label: "Cálido",
          text: "La luz de la mañana llena la cocina de 418 Alder Lane, y el porche techado invita a tardes sin prisa. Tres recámaras, dos baños y medio y un patio cercado, a pocos pasos de la biblioteca y del mercado de los sábados.",
        },
        luxury: {
          label: "Lujo",
          text: "En una calle tranquila, 418 Alder combina carpintería original con una cocina totalmente renovada. Tres recámaras y dos baños y medio en 1,850 pies cuadrados, abiertos a un porche techado y un jardín privado.",
        },
        concise: {
          label: "Conciso",
          text: "3 recámaras, 2.5 baños, 1,850 pies². Cocina renovada, porche techado, patio cercado. A dos cuadras de la biblioteca. $525,000.",
        },
      },
    },
    publish: {
      title: "Publica",
      body: "Márcalo como listo cuando te guste. Un bróker con licencia revisa el anuncio antes de que salga, así nada se publica por accidente.",
      steps: [
        { label: "Borrador", note: "Solo tú lo ves" },
        { label: "Listo para revisión del bróker", note: "Ya diste el visto bueno" },
        { label: "Publicado", note: "Los compradores lo encuentran" },
      ],
    },
  },
  fee: {
    title: "La misma tarifa, sea cual sea el precio.",
    lead: "Pagas por el anuncio, no por una parte de tu casa. Mueve el control hasta tu precio y compara.",
    price: "Precio de venta",
    percent: "Comparar con una comisión de",
    flat: "Tarifa fija de Listvoice",
    percentFee: "Comisión del {p}%",
    difference: "Te quedarías con {amount} más.",
    fine: "Precios de ejemplo, con la tarifa de Maya. Leo cuesta $999 y Grace $2,999. Las comisiones son negociables, así que tu cotización puede variar.",
    included: "Qué incluye la tarifa",
    includedItems: [
      "La conversación completa, por voz o por texto",
      "Una descripción en español y en inglés",
      "Cambios ilimitados antes de publicar",
      "Una revisión del bróker",
    ],
    excluded: "Qué no incluye",
    excludedItems: [
      "La compensación que ofrezcas al agente del comprador",
      "Fotografía y decoración",
      "Gastos de cierre, título y depósito en garantía",
    ],
  },
  reps: {
    title: "Elige con quién hablar.",
    lead: "Cinco representantes de IA. Todos piden los mismos datos, cada uno a su manera.",
    tabs: "Representantes",
    hear: "Escuchar a {name}",
    stop: "Detener",
    talk: "Hablar con {name}",
    fee: "tarifa fija de ejemplo",
    note: "Las muestras usan la voz de tu navegador.",
    unavailable: "Este navegador no tiene voz para la muestra, así que aquí tienes la frase por escrito.",
  },
  languages: {
    title: "Habla en español. Publica en los dos.",
    lead: "Habla en el idioma en que piensas. Listvoice escribe la descripción en español y en inglés, y puedes editar cada una por separado.",
    said: "Lo que dices",
    get: "Lo que se escribe",
    quote:
      "“La cocina la renovamos el año pasado, y atrás hay un porche techado donde cenamos casi todas las noches.”",
    enLabel: "English",
    esLabel: "Español",
    enText:
      "The kitchen was renovated last year, and the covered back porch is ready for dinner outside on almost any night.",
    esText:
      "Cocina renovada el año pasado y un porche trasero techado, listo para cenar al aire libre casi cualquier noche.",
    switch: "See this page in English",
    switchLang: "en",
  },
  faq: {
    title: "Buenas preguntas.",
    items: [
      {
        q: "¿Listvoice es un servicio real?",
        a: "Todavía no. Es un proyecto conceptual que muestra cómo podría funcionar un anuncio de tarifa fija creado por voz. Las casas, los precios y los representantes son datos de ejemplo, y nada de lo que escribas se publica ni se envía a un bróker.",
      },
      {
        q: "¿Tengo que usar la voz?",
        a: "No. Si escribes, tienes el mismo representante, las mismas preguntas y el mismo anuncio. También puedes silenciar el micrófono o mantener presionado un botón para hablar si hay ruido.",
      },
      {
        q: "¿Y si no sé una respuesta?",
        a: "Dilo y sigue adelante. Ese punto queda abierto en tu lista hasta que vuelvas.",
      },
      {
        q: "¿Puedo parar a la mitad?",
        a: "Sí. El diseño guarda tu borrador sobre la marcha, y la conversación sigue en la pregunta donde la dejaste.",
      },
      {
        q: "¿Los representantes son agentes con licencia?",
        a: "No. Son IA. Reúnen datos y escriben descripciones. No dan asesoría legal ni de precios, y por eso el plan incluye que un bróker con licencia revise cada anuncio.",
      },
      {
        q: "¿Qué no escribe la IA?",
        a: "Describe la propiedad y lo que hay cerca, nunca el tipo de personas que viven ahí o que deberían comprarla. Así las descripciones respetan las normas de vivienda justa.",
      },
    ],
  },
  footer: {
    title: "Ahora sí, cuéntanos de la casa.",
    concept: "Proyecto conceptual · datos de ejemplo",
    disclaimer:
      "Listvoice es un concepto de portafolio. No es una agencia inmobiliaria ni ofrece servicios inmobiliarios.",
    listings: "Mis anuncios",
  },
  missing: {
    title: "Este cuarto aún no está construido.",
    body: "Primero va la página de inicio. Esta es la siguiente del plan, o quizá la dirección tiene un error.",
    back: "Volver al inicio",
  },
};
