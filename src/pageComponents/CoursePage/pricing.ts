/**
 * Venta del curso de diseño: nombre, enlace de compra y precios con fecha.
 *
 * Todo lo que Molly puede cambiar antes del lanzamiento vive aquí arriba, y la
 * página lo lee de aquí. Nada de esto se deduce de la hora del servidor: el
 * precio vigente se calcula en el navegador del visitante, así la página sigue
 * siendo estática y el precio cambia solo, a la hora exacta, sin redeploy.
 */

/**
 * Nombre del curso, decidido por Molly el 2 dic 2026: “Que la IA sude”. El 3 dic
 * pasó a llamarse curso, no taller: subtítulo “Curso de diseño con IA, de logo
 * a campaña” (la sección de la web sigue siendo /talleres). Reemplaza a “Diseño con IA”
 * y a “Nadie se dio cuenta”. Si cambia, se cambia aquí y en la metadata de las
 * dos rutas (src/app/(es)/talleres/que-la-ia-sude y su /en). La URL pasó de
 * /talleres/diseno-con-ia a /talleres/que-la-ia-sude el 16 dic 2026 (pedido de
 * Molly); la vieja redirige con 308 desde next.config.ts, así que lo ya publicado
 * sigue funcionando. No vuelvas a cambiarla sin otra redirección.
 */
export const COURSE_NAME = 'Que la IA sude';
export const COURSE_SUBTITLE = 'Curso de diseño con IA, de logo a campaña';
export const COURSE_SUBTITLE_EN = 'A course on design with AI, from logo to campaign';

/**
 * Enlace al producto del curso en Payhip (tienda "Molly Yllom"). Se lee de
 * NEXT_PUBLIC_PAYHIP_COURSE_URL (Vercel o .env.local) y, si no está, de la
 * constante de abajo. Si los dos estuvieran vacíos, el botón saldría
 * deshabilitado con "Muy pronto". Producto del curso: jgu5Z (USD 97 en la
 * preventa), puesto aquí el 15 dic 2026 porque Vercel no tenía la variable.
 */
const PAYHIP_COURSE_URL_FALLBACK = 'https://payhip.com/b/jgu5Z';
export const PAYHIP_COURSE_URL: string = process.env.NEXT_PUBLIC_PAYHIP_COURSE_URL || PAYHIP_COURSE_URL_FALLBACK;

/**
 * Correo para pagar desde RD por transferencia. El botón "Pagar desde RD" abre
 * un correo nuevo a esta dirección con asunto y cuerpo prellenados; Molly
 * contesta por correo con los datos de la cuenta y el monto en pesos del día, y
 * el comprobante también llega por correo (decidido por Molly el 3 dic 2026).
 * Los datos bancarios NUNCA van en la página.
 */
export const RD_PAY_EMAIL = 'hola@mollyyllom.com';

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
 * - Desde que se puede comprar (17 dic), quien compra entra AL MOMENTO a lo que
 *   ya está listo: Antes de empezar, módulo 0 y del 0.5 al 4 (el 4 desde el 17 dic). Los módulos 5 a 8
 *   se van abriendo a medida que Molly termina de editarlos, con aviso por
 *   correo (decidido por Molly el 16 dic 2026; antes el curso abría completo
 *   el 12 ene y había un bono de fundador el 28 dic con los módulos 0.5 a 2.5:
 *   las dos cosas se quitaron).
 * - COURSE_COMPLETE_AT: miércoles 6 ene 2027 (00:00), Día de Reyes. El curso
 *   está completo ("tu regalo de Reyes"). Desde ahí la página ya no habla de
 *   módulos que faltan. Entre el cierre de la preventa y REGULAR_PRICE_AT:
 *   USD 147 (fase "launch" mientras faltan módulos, "open" con el curso ya
 *   completo).
 * - REGULAR_PRICE_AT: lunes 25 ene 2027, 8:00 p. m. (decidido por Molly el
 *   3 dic). Desde ahí, USD 297, siempre abierto.
 */
export const LIVE_AT = new Date('2026-12-17T20:00:00-04:00');
export const PRESALE_OPENS_AT = new Date('2026-12-17T20:30:00-04:00');
export const PRESALE_ENDS_AT = new Date('2026-12-23T20:00:00-04:00');
export const COURSE_COMPLETE_AT = new Date('2027-01-06T00:00:00-04:00');
export const REGULAR_PRICE_AT = new Date('2027-01-25T20:00:00-04:00');

export const PRICE_PRESALE_USD = 97;
export const PRICE_LAUNCH_USD = 147;
export const PRICE_REGULAR_USD = 297;

/** Mentoría 1 a 1 de 1 h: USD 100, USD 75 para quien compra el curso (cupón en Payhip). */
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
 * - launch: USD 147, ya cerró la preventa; se entra al momento y los módulos
 *   5 a 8 se siguen abriendo hasta el 6 ene.
 * - open: USD 147, el curso ya está completo; dura hasta el lun 25 ene, 8:00 p. m.
 * - regular: USD 297, siempre abierto.
 */
export type SalePhase = 'before' | 'presale' | 'launch' | 'open' | 'regular';

export const salePhaseAt = (now: Date): SalePhase => {
  if (now < PRESALE_OPENS_AT) return 'before';
  if (now < PRESALE_ENDS_AT) return 'presale';
  if (now < COURSE_COMPLETE_AT) return 'launch';
  if (now < REGULAR_PRICE_AT) return 'open';
  return 'regular';
};

export const priceForPhase = (phase: SalePhase): number => {
  // Before opening, the page announces the presale price.
  if (phase === 'before' || phase === 'presale') return PRICE_PRESALE_USD;
  if (phase === 'launch' || phase === 'open') return PRICE_LAUNCH_USD;
  return PRICE_REGULAR_USD;
};

/** El precio que sigue después de la fase actual (para "después, USD X"). */
export const nextPriceAfter = (phase: SalePhase): number =>
  phase === 'before' || phase === 'presale' ? PRICE_LAUNCH_USD : PRICE_REGULAR_USD;

/** Hasta cuándo dura el precio de la fase actual. */
export const phaseDeadline = (phase: SalePhase): Date =>
  phase === 'before' || phase === 'presale' ? PRESALE_ENDS_AT : REGULAR_PRICE_AT;

/** "23 de diciembre, 8:00 p. m." / "December 23, 8:00 PM", siempre en hora de AST. */
export const formatDeadline = (date: Date, lang: 'es' | 'en') =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es-DO' : 'en-US', {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

/** "6 de enero" / "January 6", sin hora, en hora de AST. */
export const formatDay = (date: Date, lang: 'es' | 'en') =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es-DO' : 'en-US', {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'long',
  }).format(date);

/** Enlace mailto a RD_PAY_EMAIL con asunto y cuerpo prellenados. */
export const rdMailtoUrl = (subject: string, body: string) =>
  `mailto:${RD_PAY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
