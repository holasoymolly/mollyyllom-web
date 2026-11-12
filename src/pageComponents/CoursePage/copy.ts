/**
 * Copia de la página de venta del taller de diseño.
 *
 * Escrita a mano en cada idioma, como PrivacyPage: el español es la página de
 * venta completa; el inglés es una versión corta que avisa que el taller es en
 * español (igual que /en/talleres). Si cambia un dato (precio, fecha, módulo),
 * cámbialo en las dos versiones en el mismo commit.
 *
 * El temario sale de talleres/docs/estructura-del-curso.md (12 nov 2026). Los
 * minutos son los de cada guion. Si cambia un guion, se regenera esa tabla y
 * se actualiza esta.
 *
 * Precios y planes de Claude: verificados el 12 nov 2026; reconfirmar antes de
 * lanzar (el plan Pro, USD 20 al mes, es el mínimo para usar Claude Code).
 */

export type Module = {
  number: string;
  title: string;
  minutes: number;
  /** Lo que tiene el alumno en la mano al terminar el módulo. */
  outcome: string;
  opens: string;
};

export type Faq = { q: string; a: string };

export const MODULES: Module[] = [
  {
    number: 'Antes',
    title: 'Instalar Claude y Claude Code en tu Mac',
    minutes: 8,
    outcome: 'Todo instalado y funcionando, paso a paso, antes de la primera lección.',
    opens: '27 ene',
  },
  {
    number: '0',
    title: 'Lo que viste este mes',
    minutes: 30,
    outcome: 'Cómo se hizo mi feed, pieza por pieza: qué hice yo, qué hizo la IA y qué boté.',
    opens: '27 ene',
  },
  {
    number: '0.5',
    title: 'Fundamentos: entender la IA antes de dirigirla',
    minutes: 50,
    outcome: 'Qué es un LLM, qué modelo usar para qué, cómo pedir y cómo corregir. Y qué nunca le das.',
    opens: '27 ene',
  },
  {
    number: '1',
    title: 'Mentalidad',
    minutes: 20,
    outcome: 'Claro qué le delegas a la IA y qué no le delegas nunca.',
    opens: '27 ene',
  },
  {
    number: '1.5',
    title: 'Del chat al Project: contexto y Connectors',
    minutes: 30,
    outcome: 'Tu primer Project con el contexto de la marca, y la IA conectada a tus apps.',
    opens: '27 ene',
  },
  {
    number: '2',
    title: 'Tu estudio con agents',
    minutes: 60,
    outcome: 'Tu estudio montado en Claude Code: una carpeta por proyecto, su CLAUDE.md y tus primeras skills.',
    opens: '27 ene',
  },
  {
    number: '2.5',
    title: 'Cuando algo sale mal',
    minutes: 20,
    outcome: 'Leer lo que el agent va a hacer antes de aprobarlo, deshacer sin perder trabajo y no asustarte con los errores.',
    opens: '27 ene',
  },
  {
    number: '3',
    title: 'Estrategia',
    minutes: 45,
    outcome: 'La agenda del workshop con el cliente, el informe estratégico y el perfil estético.',
    opens: '27 ene',
  },
  {
    number: '4',
    title: 'Logo',
    minutes: 60,
    outcome: 'Brief, rondas, auditoría de originalidad, chequeo de marca registrada y el razonamiento de la propuesta.',
    opens: '3 feb',
  },
  {
    number: '5',
    title: 'Sistema e imágenes',
    minutes: 70,
    outcome: 'Del logo al sistema, y escenas y mockups con la marca encima de la imagen, nunca dentro.',
    opens: '10 feb',
  },
  {
    number: '6',
    title: 'Web y app',
    minutes: 60,
    outcome: 'Una web publicada y un prototipo de app que se puede clicar, sin saber programar.',
    opens: '17 feb',
  },
  {
    number: '7',
    title: 'Campaña',
    minutes: 55,
    outcome: 'El calendario, la guía de voz para que los textos no suenen a IA, piezas estáticas y video corto.',
    opens: '24 feb',
  },
  {
    number: '8',
    title: 'Cobrar el nuevo flujo',
    minutes: 30,
    outcome: 'Cómo cotizar ahora que vas más rápido, cómo decírselo al cliente, derechos de las imágenes y cláusulas para tu contrato.',
    opens: '3 mar',
  },
];

export const TOTAL_MINUTES = MODULES.reduce((sum, m) => sum + m.minutes, 0);

export const INCLUDES: { title: string; body: string }[] = [
  {
    title: 'Plantillas de mi método',
    body: 'Agenda del workshop, informe estratégico, perfil estético, brief de logo, razonamiento de logo y guía de voz. En Markdown, para que Claude las lea dentro de la carpeta de tu proyecto.',
  },
  {
    title: 'Un CLAUDE.md base',
    body: 'Las instrucciones de partida para la carpeta de cada proyecto. Lo llenas con lo que ya sabes del cliente.',
  },
  {
    title: 'Tres skills',
    body: 'Método de marca, rondas de logo y voz. Son un punto de partida: las mejores son las que vas corrigiendo con tu propio trabajo.',
  },
  {
    title: 'Prompts de imagen',
    body: 'Por tipo de escena, más todos los prompts que salen en los videos, listos para copiar.',
  },
  {
    title: 'Cláusulas para tu contrato',
    body: 'En lenguaje sencillo, para hablar del uso de IA con tu cliente. Te digo cuáles conviene que revise un abogado.',
  },
  {
    title: 'Glosario',
    body: 'Los términos en inglés que vas a oír (prompt, agent, deploy, usage limits...) y qué significan.',
  },
  {
    title: 'La Mecedora, la marca de ejemplo',
    body: 'Una panadería inventada de Villa Consuelo. Es la que uso en los videos, del cliente al calendario, para que compares tu proyecto con algo terminado.',
  },
  {
    title: 'El proyecto final',
    body: 'Una marca ficticia completa en dos semanas, con una lista para revisarla por tu cuenta (y para que Claude la revise contigo).',
  },
];

export const FAQ_ES: Faq[] = [
  {
    q: '¿Tengo que instalar algo?',
    a: 'Sí: la app de Claude y Claude Code en tu Mac. El primer video (8 minutos) es solo eso, paso a paso, y viene con una guía en PDF de qué es de pago, qué es gratis y cómo cuidar tu privacidad.',
  },
  {
    q: 'No soy técnica ni técnico. ¿Lo voy a poder seguir?',
    a: 'Sí. La terminal asusta al principio y por eso tiene su propia lección, "perderle el miedo". Después hay un módulo entero para cuando algo sale mal: cómo leer lo que el agent va a hacer, cómo deshacer y qué errores parecen graves y no son nada. La web del módulo 6 se hace sin saber programar.',
  },
  {
    q: '¿Sirve en Windows?',
    a: 'No. El taller se grabó y se enseña solo en Mac. Mucho de lo que ves se puede hacer en Windows, pero los pasos, los atajos y las rutas son de Mac, y no tengo cómo ayudarte con lo demás.',
  },
  {
    q: '¿Qué plan de Claude necesito?',
    a: 'El plan Pro como mínimo, que hoy cuesta USD 20 al mes. Con el plan gratis no alcanza para Claude Code. Algunas herramientas de imagen y de web cobran aparte; en cada módulo te digo qué cuesta y qué opción gratis hay.',
  },
  {
    q: '¿Y si uso ChatGPT?',
    a: 'El taller es para Claude y Claude Code. Los fundamentos te sirven en cualquier herramienta, pero si lo adaptas a ChatGPT u otra, lo haces bajo tu responsabilidad, y las dudas que respondo por correo son sobre Claude.',
  },
  {
    q: '¿Cuánto tiempo me toma?',
    a: 'Son unas 9 horas de video en lecciones cortas, más el proyecto final, que está pensado para dos semanas. Vas a tu ritmo. Los módulos 0 a 3 se abren el 27 de enero y después sale uno por semana, hasta el 8 el 3 de marzo.',
  },
  {
    q: '¿Hay clases en vivo?',
    a: 'No. Todo es pregrabado y lo ves cuantas veces quieras. Las dudas, preguntas y errores me los escribes a hola@mollyyllom.com, y además está la comunidad de WhatsApp de alumnos. Si quieres que revise tu proyecto de cerca, eso es la mentoría 1 a 1.',
  },
  {
    q: '¿Cómo entro al curso?',
    a: 'Compras en Payhip y entras con tu correo. Los videos y los archivos quedan ahí, y cada módulo nuevo aparece el día que se abre.',
  },
  {
    q: '¿Y si no es para mí?',
    a: 'Tienes 14 días desde la compra. Si ves que no es para ti, me escribes a hola@mollyyllom.com y te devuelvo el dinero.',
  },
  {
    q: '¿En qué moneda pago? ¿Me dan factura?',
    a: 'Pagas en dólares (USD) en Payhip, a través de PayPal. Tu banco hace la conversión, así que el monto en pesos depende de la tasa de ese día; el que ves en esta página es aproximado. Payhip te manda el recibo por correo. Si necesitas algo más formal para tu empresa, escríbeme antes de comprar.',
  },
];

export const EN = {
  label: 'Recorded workshop · In Spanish',
  intro:
    'Everything you saw on my feed since November, I made by directing AI. I directed, the AI executed. This workshop shows you how, piece by piece, so you can deliver a full brand, from strategy to campaign, with an AI workflow you can actually charge for.',
  spanishNote:
    "Heads up: the workshop is in Spanish. The videos, the templates and the email support are all in Spanish. Technical terms stay in English, the way you'll see them on screen.",
  facts: [
    'About 9 hours of recorded video',
    'For Claude and Claude Code users',
    'Mac only',
    'Claude Pro plan at minimum (USD 20 a month)',
    '14-day refund',
  ],
  priceLabel: 'Price',
  readSpanish: 'Read the full page in Spanish →',
};
