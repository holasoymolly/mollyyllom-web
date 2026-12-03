/**
 * Venta del taller de diseño: nombre, enlace de compra y precios con fecha.
 *
 * Todo lo que Molly puede cambiar antes del lanzamiento vive aquí arriba, y la
 * página lo lee de aquí. Nada de esto se deduce de la hora del servidor: el
 * precio vigente se calcula en el navegador del visitante, así la página sigue
 * siendo estática y el precio cambia solo, a la hora exacta, sin redeploy.
 */

/**
 * Nombre del taller, decidido por Molly el 2 dic 2026: «Que la IA sude», con
 * «Diseño con IA, de logo a campaña» de subtítulo. Reemplaza a «Diseño con IA»
 * y a «Nadie se dio cuenta». Si cambia, se cambia aquí y en la metadata de las
 * dos rutas (src/app/talleres/diseno-con-ia y su /en). La URL no cambia.
 */
export const COURSE_NAME = 'Que la IA sude';
export const COURSE_SUBTITLE = 'Diseño con IA, de logo a campaña';
export const COURSE_SUBTITLE_EN = 'Design with AI, from logo to campaign';

/**
 * Enlace al producto del taller en Payhip (tienda "Molly Yllom"). Se lee de
 * NEXT_PUBLIC_PAYHIP_COURSE_URL (Vercel o .env.local) y, si no está, de la
 * constante de abajo. Mientras los dos estén vacíos, el botón sale
 * deshabilitado con "Muy pronto".
 * TODO(Molly): crear el producto en Payhip y pegar su enlace aquí o en Vercel.
 */
const PAYHIP_COURSE_URL_FALLBACK = '';
export const PAYHIP_COURSE_URL: string = process.env.NEXT_PUBLIC_PAYHIP_COURSE_URL || PAYHIP_COURSE_URL_FALLBACK;

/**
 * WhatsApp para pagar desde RD por transferencia (sin el +, solo dígitos). El
 * botón "Pagar desde RD" abre un chat con este número y un mensaje prellenado;
 * Molly contesta con los datos de la cuenta y el monto en pesos del día. Los
 * datos bancarios NUNCA van en la página.
 * TODO(Molly): confirmar que este es el WhatsApp donde quieres recibir los
 * comprobantes. Es el número que ya sale en tu CV público (src/cv/data/...).
 * Si lo dejas vacío, el botón no sale y la nota dice "escríbeme a hola@...".
 */
export const WHATSAPP_NUMBER: string = '18094408161';

/**
 * Horario de la preventa de diciembre (plan aprobado por Molly el 2 dic 2026,
 * talleres/lanzamiento/plan-preventa-diciembre.md), en hora de Santo Domingo y
 * Puerto Rico (America/Puerto_Rico = AST, UTC-4 todo el año, sin horario de
 * verano, así que el desfase fijo -04:00 es exacto).
 *
 * - Hasta LIVE_AT / PRESALE_OPENS_AT (fase "before"): la página se publica el
 *   martes 15 dic con la revelación e invita a la clase gratis por Instagram
 *   Live del jueves 17 dic a las 8:00 p. m.: "la preventa abre el jueves 17 en
 *   el Live".
 * - PRESALE_OPENS_AT: jueves 17 dic, 8:30 p. m. Se abre a mitad del Live para
 *   que, cuando Molly diga "ya está abierta" al final, el botón ya funcione.
 *   Si prefiere que abra justo al terminar, se cambia aquí.
 * - PRESALE_ENDS_AT: miércoles 23 dic, 8:00 p. m. Cierra la preventa de
 *   fundador (USD 97). La fecha no se mueve.
 * - COURSE_OPENS_AT: martes 12 ene 2027 (00:00). Abre el curso completo.
 *   Entre el cierre de la preventa y la apertura: USD 147.
 * - Desde la apertura: USD 297, siempre abierto.
 * - FOUNDER_BONUS_AT: lunes 28 dic. Bono de fundador: acceso anticipado a los
 *   módulos 0.5 a 2.5, SOLO si la edición llega. La página lo dice con ese
 *   "si"; si no llega, no se promete nada más.
 */
export const LIVE_AT = new Date('2026-12-17T20:00:00-04:00');
export const PRESALE_OPENS_AT = new Date('2026-12-17T20:30:00-04:00');
export const PRESALE_ENDS_AT = new Date('2026-12-23T20:00:00-04:00');
export const COURSE_OPENS_AT = new Date('2027-01-12T00:00:00-04:00');
export const FOUNDER_BONUS_AT = new Date('2026-12-28T00:00:00-04:00');

export const PRICE_PRESALE_USD = 97;
export const PRICE_LAUNCH_USD = 147;
export const PRICE_REGULAR_USD = 297;

/** Mentoría 1 a 1 de 1 h: USD 100, USD 75 para quien compra el taller (cupón en Payhip). */
export const MENTORSHIP_PRICE_USD = 100;
export const MENTORSHIP_STUDENT_PRICE_USD = 75;

/**
 * Pesos dominicanos por dólar, solo para mostrar un equivalente aproximado.
 * Tasa de venta del Banco Central del 2 dic 2026: RD$61.6493 (fuente en
 * talleres/docs/investigacion.md). Quien paga desde RD por transferencia paga
 * con la tasa de venta del día del pago; reconfirmar esta el 15 dic.
 */
export const DOP_PER_USD = 61.65;

/** Pesos aproximados, redondeados a la centena para que nadie lo lea como precio exacto. */
export const approxDop = (usd: number) => Math.round((usd * DOP_PER_USD) / 100) * 100;

export const TIMEZONE = 'America/Puerto_Rico';

/**
 * - before: aún no abre la preventa; la página invita al Live del 17 dic.
 * - presale: preventa de fundador a USD 97, hasta el 23 dic a las 8:00 p. m.
 * - launch: USD 147, ya cerró la preventa y el curso aún no abre (12 ene).
 * - regular: USD 297, el curso ya está abierto.
 */
export type SalePhase = 'before' | 'presale' | 'launch' | 'regular';

export const salePhaseAt = (now: Date): SalePhase => {
  if (now < PRESALE_OPENS_AT) return 'before';
  if (now < PRESALE_ENDS_AT) return 'presale';
  if (now < COURSE_OPENS_AT) return 'launch';
  return 'regular';
};

export const priceForPhase = (phase: SalePhase): number => {
  // Before opening, the page announces the presale price.
  if (phase === 'before' || phase === 'presale') return PRICE_PRESALE_USD;
  if (phase === 'launch') return PRICE_LAUNCH_USD;
  return PRICE_REGULAR_USD;
};

/** El precio que sigue después de la fase actual (para "después, USD X"). */
export const nextPriceAfter = (phase: SalePhase): number =>
  phase === 'before' || phase === 'presale' ? PRICE_LAUNCH_USD : PRICE_REGULAR_USD;

/** Hasta cuándo dura el precio de la fase actual. */
export const phaseDeadline = (phase: SalePhase): Date =>
  phase === 'before' || phase === 'presale' ? PRESALE_ENDS_AT : COURSE_OPENS_AT;

/** "23 de diciembre, 8:00 p. m." / "December 23, 8:00 PM", siempre en hora de AST. */
export const formatDeadline = (date: Date, lang: 'es' | 'en') =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es-DO' : 'en-US', {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

/** "12 de enero" / "January 12", sin hora, en hora de AST. */
export const formatDay = (date: Date, lang: 'es' | 'en') =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es-DO' : 'en-US', {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'long',
  }).format(date);

/** Enlace de WhatsApp con el mensaje prellenado, o '' si no hay número. */
export const whatsappUrl = (message: string) =>
  WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}` : '';
