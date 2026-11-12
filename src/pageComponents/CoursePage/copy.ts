/**
 * Copia de la página de venta del taller de diseño.
 *
 * Escrita a mano en cada idioma, como PrivacyPage: el español es la página de
 * venta completa; el inglés es una versión corta que avisa que el taller es en
 * español (igual que /en/talleres). Si cambia un dato (precio, fecha, módulo),
 * cámbialo en las dos versiones en el mismo commit.
 *
 * Corta a propósito (pedido de Molly, 12 nov 2026): frases cortas, nada de
 * párrafos de más de dos líneas en escritorio.
 *
 * El temario sale de talleres/docs/estructura-del-curso.md (12 nov 2026). Los
 * minutos son los de cada guion. Desde el cambio a febrero (12 nov 2026) todos
 * los módulos se abren juntos el 2 feb, así que el temario no lleva fechas.
 * Si cambia un guion, se regenera esa tabla y
 * se actualiza esta. Las cifras de la franja salen de los docs del taller:
 * 27 posts en noviembre (registro, en docs/pendientes-de-molly.md).
 *
 * Precios y planes de Claude: verificados el 12 nov 2026; reconfirmar antes de
 * lanzar (el plan Pro, USD 20 al mes, es el mínimo para usar Claude Code).
 */

export type Module = { number: string; title: string; minutes: number };
export type Faq = { q: string; a: string };

export const MODULES: Module[] = [
  { number: 'A', title: 'Instalar Claude y Claude Code en tu Mac', minutes: 8 },
  { number: '0', title: 'Lo que viste este mes', minutes: 30 },
  { number: '0.5', title: 'Fundamentos: entender la IA antes de dirigirla', minutes: 50 },
  { number: '1', title: 'Mentalidad', minutes: 20 },
  { number: '1.5', title: 'Del chat al Project: contexto y Connectors', minutes: 30 },
  { number: '2', title: 'Tu estudio con agents', minutes: 60 },
  { number: '2.5', title: 'Cuando algo sale mal', minutes: 20 },
  { number: '3', title: 'Estrategia', minutes: 45 },
  { number: '4', title: 'Logo', minutes: 60 },
  { number: '5', title: 'Sistema e imágenes', minutes: 70 },
  { number: '6', title: 'Web y app', minutes: 60 },
  { number: '7', title: 'Campaña', minutes: 55 },
  { number: '8', title: 'Cobrar el nuevo flujo', minutes: 30 },
];

export const TOTAL_MINUTES = MODULES.reduce((sum, m) => sum + m.minutes, 0);

/** The four big steps of the course path. `icon` is resolved in the component. */
export const PATH = [
  { icon: 'strategy', title: 'Estrategia', line: 'Workshop, informe y perfil estético.' },
  { icon: 'logo', title: 'Logo y sistema', line: 'El logo lo haces tú. Nunca lo genera la IA.' },
  { icon: 'web', title: 'Web', line: 'Publicada, sin saber programar.' },
  { icon: 'campaign', title: 'Campaña', line: 'Calendario, textos y video corto.' },
] as const;

export const FOR_YOU = [
  'Diseñas o diriges arte.',
  'Quieres llevar una marca de principio a fin.',
  'Usas Claude, o lo vas a usar.',
  'Trabajas en una Mac.',
];

export const NOT_FOR_YOU = [
  'Quieres que la IA te haga el logo.',
  'Trabajas en Windows.',
  'Prefieres ChatGPT (adaptarlo va por tu cuenta).',
  'Buscas clases en vivo.',
];

/** What's included. `icon` is resolved in the component. Max six words per line. */
export const INCLUDES = [
  { icon: 'templates', title: 'Plantillas de mi método', line: 'Workshop, informe, brief y razonamiento.' },
  { icon: 'claude', title: 'Un CLAUDE.md base', line: 'Para la carpeta de cada proyecto.' },
  { icon: 'skills', title: 'Tres skills', line: 'Marca, rondas de logo y voz.' },
  { icon: 'prompts', title: 'Prompts listos', line: 'De imagen y de cada video.' },
  { icon: 'clauses', title: 'Cláusulas para tu contrato', line: 'En lenguaje sencillo.' },
  { icon: 'glossary', title: 'Glosario', line: 'Los términos en inglés, explicados.' },
  { icon: 'example', title: 'La Mecedora', line: 'Panadería inventada de Villa Consuelo.' },
  { icon: 'final', title: 'Proyecto final', line: 'Una marca completa en dos semanas.' },
] as const;

export const HOW = [
  { icon: 'video', label: 'Grabado' },
  { icon: 'pace', label: 'A tu ritmo' },
  { icon: 'mail', label: 'Dudas por correo' },
  { icon: 'whatsapp', label: 'Comunidad de WhatsApp' },
] as const;

export const FAQ_ES: Faq[] = [
  {
    q: '¿Tengo que instalar algo?',
    a: 'Sí: la app de Claude y Claude Code. El primer video (8 minutos) te lleva paso a paso.',
  },
  {
    q: 'No soy técnica ni técnico. ¿Lo voy a poder seguir?',
    a: 'Sí. La terminal tiene su propia lección, y hay un módulo entero para cuando algo sale mal.',
  },
  {
    q: '¿Sirve en Windows?',
    a: 'No. Todo está grabado y explicado en Mac.',
  },
  {
    q: '¿Qué plan de Claude necesito?',
    a: 'El Pro como mínimo, USD 20 al mes. Si una herramienta de imagen cobra aparte, te lo digo en su módulo.',
  },
  {
    q: '¿Y si uso ChatGPT?',
    a: 'El taller es para Claude. Si lo adaptas, va por tu cuenta, y las dudas que respondo son sobre Claude.',
  },
  {
    q: '¿Cuánto tiempo me toma?',
    a: 'Unas 9 horas de video y dos semanas para el proyecto final. A tu ritmo.',
  },
  {
    q: '¿Hay clases en vivo?',
    a: 'No. Todo es grabado. Las dudas me las escribes a hola@mollyyllom.com.',
  },
  {
    q: '¿Cómo entro al curso?',
    a: 'Compras en Payhip y entras con tu correo. Tienes el curso completo desde el primer día.',
  },
  {
    q: '¿Y si no es para mí?',
    a: 'Tienes 14 días. Me escribes y te devuelvo el dinero.',
  },
  {
    q: '¿En qué moneda pago? ¿Me dan factura?',
    a: 'En dólares, por PayPal; los pesos de esta página son aproximados. Payhip te manda el recibo. Si necesitas factura, escríbeme antes de comprar.',
  },
];

export const EN = {
  label: 'Recorded workshop · In Spanish',
  line: 'Everything on my feed since November, I made by directing AI. This is how.',
  spanishNote: 'Heads up: the videos, the templates and the support are in Spanish.',
  readSpanish: 'Read the full page in Spanish →',
};

/**
 * Molly's own feed pieces (no clients, no Aerosol brands), chosen by the
 * workshop team on 12 Nov 2026 and copied from talleres/lanzamiento/feed-para-la-web/.
 * Ordered so light and dark covers alternate in the 3×3 grid.
 */
const FEED = '/img/talleres/feed';

export const FEED_GRID: { src: string; alt: string }[] = [
  { src: `${FEED}/aA-1.webp`, alt: 'Anexo editorial: En casa de herrero, cuchillo de palo' },
  { src: `${FEED}/p00-1.webp`, alt: 'MOLLIKEA: kit de marca con personaje' },
  { src: `${FEED}/prx-1.webp`, alt: 'Mollycilina: empaque en 3D' },
  { src: `${FEED}/v01-1.webp`, alt: 'Cómic de Venenito' },
  { src: `${FEED}/aD-1.webp`, alt: 'Anexo editorial: Desde el Caribe, para el mundo' },
  { src: `${FEED}/pfaq-1.webp`, alt: 'Lo que más me preguntan por DM' },
  { src: `${FEED}/pmp-1.webp`, alt: 'Materia prima' },
  { src: `${FEED}/pmol-1.webp`, alt: 'Hola, soy Molly' },
  { src: `${FEED}/ptr-1.webp`, alt: 'Solución de problemas' },
];

export type ShowcaseItem = { src: string; alt: string; poster?: string };

/** "Lo que vas a poder hacer": one row per kind of piece, label of 2 to 4 words. */
export const SHOWCASE: { label: string; items: ShowcaseItem[] }[] = [
  {
    label: 'Una marca con personaje',
    items: [
      { src: `${FEED}/p00-1.webp`, alt: 'Portada del kit de marca MOLLIKEA' },
      { src: `${FEED}/p00-3.webp`, alt: 'Sistema de íconos de MOLLIKEA' },
      { src: `${FEED}/p01-1.webp`, alt: 'Piezas incluidas, ilustradas' },
    ],
  },
  {
    label: 'Producto en 3D',
    items: [
      { src: `${FEED}/prx-1.webp`, alt: 'Empaque de Mollycilina en 3D' },
      { src: `${FEED}/prx-7.webp`, alt: 'Receta con la marca' },
    ],
  },
  {
    label: 'Carruseles editoriales',
    items: [
      { src: `${FEED}/aA-1.webp`, alt: 'En casa de herrero, cuchillo de palo' },
      { src: `${FEED}/aB-1.webp`, alt: 'LoRA es un brand book para la IA' },
      { src: `${FEED}/aC-1.webp`, alt: 'El tiempo no es la variable' },
      { src: `${FEED}/aD-1.webp`, alt: 'Desde el Caribe, para el mundo' },
    ],
  },
  {
    label: 'Reels animados',
    items: [
      { src: `${FEED}/reel-manual.mp4`, poster: `${FEED}/reel-manual-poster.webp`, alt: 'Reel: instrucciones ilustradas de MOLLIKEA' },
      { src: `${FEED}/reel-revision.mp4`, poster: `${FEED}/reel-revision-poster.webp`, alt: 'Reel: Instagram cambió, tipografía en movimiento' },
    ],
  },
  {
    label: 'Ilustración y cómic',
    items: [
      { src: `${FEED}/v01-1.webp`, alt: 'Venenito, cómic' },
      { src: `${FEED}/v03-1.webp`, alt: 'Venenito frente a la compu, cómic' },
    ],
  },
  {
    label: 'Fotos con criterio',
    items: [
      { src: `${FEED}/random-01.webp`, alt: 'Foto de stickers y anillos' },
      { src: `${FEED}/04-cafecito.webp`, alt: 'Foto de un cafecito' },
    ],
  },
];
