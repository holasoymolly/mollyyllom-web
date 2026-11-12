/**
 * Venta del taller de diseño: nombre, enlace de compra y precios con fecha.
 *
 * Todo lo que Molly puede cambiar antes del lanzamiento vive aquí arriba, y la
 * página lo lee de aquí. Nada de esto se deduce de la hora del servidor: el
 * precio vigente se calcula en el navegador del visitante, así la página sigue
 * siendo estática y el precio cambia solo, a la hora exacta, sin redeploy.
 */

/**
 * Nombre provisional. Molly aún escoge el nombre del taller; el recomendado es
 * "Nadie se dio cuenta" (con "Diseño con IA, de logo a campaña" de subtítulo).
 * Cuando decida, se cambia aquí y en la metadata de las dos rutas.
 */
export const COURSE_NAME = 'Diseño con IA';
export const COURSE_SUBTITLE = 'de logo a campaña';
export const COURSE_SUBTITLE_EN = 'from logo to campaign';

/**
 * Enlace al producto del taller en Payhip (tienda "Molly Yllom"). Mientras esté
 * vacío, el botón sale deshabilitado con "Muy pronto", igual que la lista de
 * espera cuando no tenía el form de Kit.
 */
export const PAYHIP_COURSE_URL: string = '';

/**
 * Horario de la venta, en hora de Santo Domingo y Puerto Rico
 * (America/Puerto_Rico = AST, UTC-4 todo el año, sin horario de verano, así
 * que el desfase fijo -04:00 es exacto).
 *
 * - SALE_OPENS_AT: miércoles 27 de enero de 2027 (el plan dice "martes", pero en 2027 el 27 cae miércoles). La venta abre al terminar la
 *   clase gratis en vivo. La hora de la clase aún no está decidida: 9:00 p. m.
 *   es un supuesto (clase a las 8:00 p. m. + 55 min). Ajustar cuando se fije.
 * - LIST_COUPON_ENDS_AT: 48 h después de abrir (viernes 29 de enero, misma hora).
 *   El precio público es USD 147 desde que abre; la lista de espera recibe por
 *   correo un cupón de Payhip de USD 50 (paga USD 97) que vence a esta hora.
 *   Ver talleres/lanzamiento/payhip-curso.md (opción A). La página solo avisa
 *   del cupón; el descuento lo aplica Payhip.
 * - LAUNCH_PRICE_ENDS_AT: lunes 1 de febrero de 2027, 11:59:59 p. m. AST.
 *   Hasta ahí, USD 147.
 * - Después: USD 297.
 */
export const SALE_OPENS_AT = new Date('2027-01-27T21:00:00-04:00');
export const LIST_COUPON_ENDS_AT = new Date('2027-01-29T21:00:00-04:00');
export const LAUNCH_PRICE_ENDS_AT = new Date('2027-02-01T23:59:59-04:00');

export const PRICE_LAUNCH_USD = 147;
/** Descuento del cupón de la lista en Payhip: 147 - 50 = 97. */
export const LIST_COUPON_DISCOUNT_USD = 50;
export const LIST_COUPON_PRICE_USD = PRICE_LAUNCH_USD - LIST_COUPON_DISCOUNT_USD;
export const PRICE_REGULAR_USD = 297;

/** Mentoría 1 a 1 de 1 h: USD 100, USD 75 para quien compra el taller (cupón en Payhip). */
export const MENTORSHIP_PRICE_USD = 100;
export const MENTORSHIP_STUDENT_PRICE_USD = 75;

/**
 * Pesos dominicanos por dólar, solo para mostrar un equivalente aproximado.
 * El cobro es siempre en USD. Tasa de referencia puesta a mano el 12 nov 2026
 * sin fuente verificada: reconfirmar con la tasa del Banco Central la semana
 * del lanzamiento.
 */
export const DOP_PER_USD = 63;

/** Pesos aproximados, redondeados a la centena para que nadie lo lea como precio exacto. */
export const approxDop = (usd: number) => Math.round((usd * DOP_PER_USD) / 100) * 100;

export const TIMEZONE = 'America/Puerto_Rico';

/**
 * - before: aún no abre la venta.
 * - list: abierta a USD 147 y el cupón de la lista (USD 97) sigue vigente.
 * - launch: USD 147, el cupón ya venció.
 * - regular: USD 297.
 */
export type SalePhase = 'before' | 'list' | 'launch' | 'regular';

export const salePhaseAt = (now: Date): SalePhase => {
  if (now < SALE_OPENS_AT) return 'before';
  if (now < LIST_COUPON_ENDS_AT) return 'list';
  if (now <= LAUNCH_PRICE_ENDS_AT) return 'launch';
  return 'regular';
};

export const priceForPhase = (phase: SalePhase): number => {
  if (phase === 'list' || phase === 'launch') return PRICE_LAUNCH_USD;
  return PRICE_REGULAR_USD;
};

/** "29 de enero, 9:00 p. m." / "January 29, 9:00 PM", siempre en hora de AST. */
export const formatDeadline = (date: Date, lang: 'es' | 'en') =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es-DO' : 'en-US', {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
