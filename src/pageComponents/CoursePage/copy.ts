/**
 * Copia de la página de venta del curso de diseño.
 *
 * Escrita a mano en cada idioma, como PrivacyPage: el español es la página de
 * venta completa; el inglés es una versión corta que avisa que el curso es en
 * español (igual que /en/talleres). Si cambia un dato (precio, fecha, módulo),
 * cámbialo en las dos versiones en el mismo commit.
 *
 * Corta a propósito (pedido de Molly, 12 nov 2026): frases cortas, nada de
 * párrafos de más de dos líneas en escritorio.
 *
 * El temario sale de talleres/docs/estructura-del-curso.md (12 nov 2026; el 2
 * dic, módulo 2 = 65 min y módulo 5 = 72 min; el 3 dic, módulo 0 = 35 y módulo 8 = 32,
 * según los guiones completos). Los minutos son los de cada
 * guion. Desde el 16 dic 2026 (Molly): quien compra entra al momento a Antes de
 * empezar, módulo 0 y del 0.5 al 4; los módulos 5 a 8 se van abriendo y el 6 ene
 * 2027 (Día de Reyes) está todo. El temario no lleva fechas por módulo.
 * Si cambia un guion, se regenera esa tabla y
 * se actualiza esta. Las cifras de la franja salen de los docs del curso:
 * 27 posts en noviembre (registro, en docs/pendientes-de-molly.md).
 *
 * Precios y planes de Claude: verificados el 12 nov 2026; reconfirmar antes de
 * lanzar (el plan Pro, USD 20 al mes, es el mínimo para usar Claude Code).
 */

export type Module = { number: string; title: string; videos: number };
/** `aComplete`: the answer once the whole course is out (6 Jan 2027), if it changes. */
export type Faq = { q: string; a: string; aComplete?: string };

export const MODULES: Module[] = [
  { number: 'A', title: 'Instalar Claude y Claude Code en tu Mac', videos: 1 },
  { number: '0', title: 'Lo que viste este mes', videos: 9 },
  { number: '0.5', title: 'Fundamentos: entender la IA antes de dirigirla', videos: 6 },
  { number: '1', title: 'Mentalidad', videos: 4 },
  { number: '1.5', title: 'Del chat al Project: contexto y Connectors', videos: 6 },
  { number: '2', title: 'Tu estudio con agents', videos: 7 },
  { number: '2.5', title: 'Cuando algo sale mal', videos: 5 },
  { number: '3', title: 'Estrategia', videos: 5 },
  { number: '4', title: 'Logo', videos: 6 },
  { number: '5', title: 'Sistema e imágenes', videos: 7 },
  { number: '6', title: 'Web y app', videos: 6 },
  { number: '7', title: 'Campaña', videos: 7 },
  { number: '8', title: 'Cobrar el nuevo flujo', videos: 6 },
];

/**
 * Duración total: 3 h 43 min sumando `talleres/grabacion/lecciones/LISTA.md` el 8 dic
 * 2026. Frase canónica: “75 lecciones cortas en 12 módulos, casi cuatro horas de video”
 * (Payhip ya dice “casi cuatro horas”).
 */
export const DURATION = { short: '4 h' };

/** “12 módulos”, como en la portada: el video de instalación (A) va aparte. */
export const MODULE_COUNT = MODULES.filter((m) => m.number !== 'A').length;

/**
 * Lecciones (un video cada una): 75, contadas en `talleres/grabacion/lecciones/LISTA.md`
 * el 8 dic 2026. Cada módulo lleva las suyas en `videos`.
 */
export const VIDEO_COUNT = MODULES.reduce((sum, m) => sum + m.videos, 0);

/** The four big steps of the course path. */
export const PATH = [
  { title: 'Estrategia', line: 'Workshop, informe y perfil estético.' },
  { title: 'Logo y sistema', line: 'El logo lo haces tú. Nunca lo genera la IA.' },
  { title: 'Web', line: 'Publicada, sin saber programar.' },
  { title: 'Campaña', line: 'Calendario, textos y video corto.' },
] as const;

export const FOR_YOU = [
  'Diseñas, diriges arte o llevas un estudio o una agencia.',
  'Quieres llevar una marca de principio a fin.',
  'Usas Claude, o lo vas a usar.',
  'Trabajas en una Mac.',
];

export const NOT_FOR_YOU = [
  'Quieres que la IA te haga el logo.',
  'Trabajas en Windows.',
  'Prefieres ChatGPT (adaptarlo va por tu cuenta).',
  'Buscas un curso con clases en vivo.',
];

/**
 * What's included. Max six words per line. Nine items so the 3×3 grid closes.
 * The monthly free Live (from March 2027) is the one promised in slide 13 of
 * the 17 Dec class.
 */
export const INCLUDES = [
  { title: 'Plantillas de mi método', line: 'Workshop, informe, brief y razonamiento.' },
  { title: 'Un CLAUDE.md base', line: 'Para la carpeta de cada proyecto.' },
  { title: 'Tres skills', line: 'Marca, rondas de logo y voz.' },
  { title: 'Prompts listos', line: 'De imagen y de cada video.' },
  { title: 'Cláusulas para tu contrato', line: 'En lenguaje sencillo.' },
  { title: 'Glosario', line: 'Los términos en inglés, explicados.' },
  { title: 'La Mecedora', line: 'Panadería inventada de Villa Consuelo.' },
  { title: 'Proyecto final', line: 'Una marca completa en dos semanas.' },
  { title: 'Un en vivo gratis al mes', line: 'Por Instagram, desde marzo.' },
] as const;

export const HOW = ['Grabado', 'A tu ritmo', 'Dudas por correo', 'Comunidad en Telegram'] as const;

/**
 * Preguntas frecuentes de la preventa de diciembre (2 dic 2026). Sin garantía de
 * reembolso (decisión de Molly, 2 dic): se dice con tacto y con lo que sí hay
 * (el Live gratis, el temario a la vista, preguntar antes de pagar).
 */
export const FAQ_ES: Faq[] = [
  {
    q: '¿Cuándo empiezo?',
    a: 'En cuanto compras. Entras de una vez a Antes de empezar, el módulo 0 y del 0.5 al 4. Los módulos 5 a 8 se van abriendo estos días, a medida que los termino de editar, y te aviso por correo cuando sale cada uno. El 6 de enero, Día de Reyes, está el curso completo: tu regalo de Reyes.',
    aComplete: 'En cuanto compras. El curso está completo y entras a todo de una vez.',
  },
  {
    q: '¿Y si no puedo ver el Live?',
    a: 'Queda la repetición en mi Instagram, @holasoymolly. Y la preventa sigue abierta hasta el miércoles 23 de diciembre a las 8:00 p. m. (hora de RD), así que te da tiempo.',
  },
  {
    q: '¿Cómo pago desde República Dominicana?',
    a: 'Por transferencia al Banco Popular, en pesos, a la tasa de venta del Banco Central del día. Toca “Pagar desde RD” o escríbeme a hola@mollyyllom.com, te paso los datos y el monto, me mandas el comprobante por correo y te doy acceso. Si tienes tarjeta en dólares o PayPal, puedes pagar directo en Payhip.',
  },
  {
    q: '¿Y desde fuera de RD?',
    a: 'En Payhip, en dólares, con PayPal o tarjeta. El acceso te llega al correo enseguida.',
  },
  {
    q: '¿Es solo para Mac?',
    a: 'Sí. Todo está grabado y explicado en Mac. Si trabajas en Windows, por ahora este curso no es para ti.',
  },
  {
    q: '¿Hay reembolso?',
    a: 'No. Por eso te enseño casi todo antes de que pagues: el Live del jueves 17 es gratis, el temario completo está aquí arriba y, si te queda una duda, me escribes a hola@mollyyllom.com antes de comprar y te contesto. Prefiero que entres sabiendo lo que te llevas.',
  },
  {
    q: '¿Se lo puedo regalar a alguien?',
    a: 'Sí, y en diciembre cae bien. Escríbeme antes de pagar a hola@mollyyllom.com con el correo de la persona, y el acceso le llega a ella.',
  },
  {
    q: '¿Tengo que instalar algo?',
    a: 'Sí: la app de Claude y Claude Code. El primer video te lleva paso a paso.',
  },
  {
    q: 'No soy técnica ni técnico. ¿Lo voy a poder seguir?',
    a: 'Sí. La terminal tiene su propia lección, y hay un módulo entero para cuando algo sale mal.',
  },
  {
    q: '¿Qué plan de Claude necesito?',
    a: 'El Pro como mínimo, USD 20 al mes. Si una herramienta de imagen cobra aparte, te lo digo en su módulo, con una opción gratis al lado.',
  },
  {
    q: '¿Y si uso ChatGPT?',
    a: 'El curso es para Claude. Si lo adaptas, va por tu cuenta, y las dudas que respondo son sobre Claude.',
  },
  {
    q: '¿Cuánto tiempo me toma?',
    a: 'Casi cuatro horas de video, en 75 lecciones cortas, y dos semanas para el proyecto final. A tu ritmo.',
  },
  {
    q: '¿Hay clases en vivo?',
    a: 'El curso es grabado. Una vez al mes, desde marzo, hago un en vivo gratis en Instagram. Las dudas me las escribes a hola@mollyyllom.com, y en la comunidad de alumnos en Telegram compartes avances.',
  },
  {
    q: '¿Me dan factura?',
    a: 'Payhip te manda el recibo. Si necesitas factura, escríbeme antes de comprar.',
  },
];

export const EN = {
  label: 'Recorded course · In Spanish',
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
