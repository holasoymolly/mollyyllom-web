'use client';

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProtectedImage } from "@/components/ProtectedImage";
import { TransitionLink } from "@/components/TransitionLink";
import { FC, ReactNode, startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  RiArrowDownSLine,
  RiBook2Line,
  RiCake3Line,
  RiChatQuoteLine,
  RiCheckLine,
  RiCloseLine,
  RiFileTextLine,
  RiFlag2Line,
  RiInstagramLine,
  RiLayoutMasonryLine,
  RiLiveLine,
  RiMagicLine,
  RiMailLine,
  RiPlayCircleLine,
  RiQuillPenLine,
  RiTelegramLine,
  RiTimeLine,
} from "react-icons/ri";
import type { IconType } from "react-icons";
import { useLanguage } from "@/context/LanguageContext";
import type { Language } from "@/i18n/translations";
import { trackClassSignupSubmitted, trackCoursePurchaseClicked } from "@/lib/analytics";
import { KIT_CLASS_FORM_ID, kitFormAction } from "@/lib/kit";
import {
  COURSE_NAME,
  COURSE_SUBTITLE,
  COURSE_SUBTITLE_EN,
  COURSE_OPENS_AT,
  FOUNDER_BONUS_AT,
  MENTORSHIP_PRICE_USD,
  MENTORSHIP_STUDENT_PRICE_USD,
  PAYHIP_COURSE_URL,
  PRESALE_ENDS_AT,
  PRICE_LAUNCH_USD,
  PRICE_PRESALE_USD,
  PRICE_REGULAR_USD,
  REGULAR_PRICE_AT,
  SalePhase,
  approxDop,
  formatDay,
  formatDeadline,
  priceForPhase,
  rdMailtoUrl,
} from "./pricing";
import { useSalePhase } from "./useSalePhase";
import { CourseWordmark, Gota, Gotas } from "./CourseWordmark";
import {
  EN,
  FAQ_ES,
  FEED_GRID,
  FOR_YOU,
  HOW,
  INCLUDES,
  MODULE_COUNT,
  MODULES,
  NOT_FOR_YOU,
  PATH,
  SHOWCASE,
  ShowcaseItem,
  DURATION,
  VIDEO_COUNT,
} from "./copy";

/*
 * Visual system (3 Dec 2026), the same as the cover, the Live slides and the ads
 * (talleres/lanzamiento/portada/generar.py): stone background, ink and violet,
 * Roboto big + IBM Plex Mono in caps with a thin rule, square corners, thin lines,
 * and the two sweat drops as the only ornament (H1, price, home notice).
 * Ink is kept for two contrast blocks only: the syllabus and the price.
 *
 * Contrast (AA): small violet text on stone is violet-700 (5.7:1); on ink,
 * violet-400 (5.9:1). violet-500 is used only for large display type and the
 * drops. Violet buttons are violet-600 with white text (5.7:1).
 */

// Analytics id, not the URL: it stays 'diseno-con-ia' after the route moved to
// /talleres/que-la-ia-sude (16 Dec 2026) so the purchase-click series stays one.
const COURSE_SLUG = 'diseno-con-ia';
const INSTAGRAM_URL = 'https://www.instagram.com/holasoymolly';

const ease = [0.25, 0.1, 0.25, 1] as const;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

const fadeUpView = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay, ease },
});

const formatUsd = (n: number) => `USD ${n}`;
const formatDop = (n: number) => `RD$ ${n.toLocaleString('en-US')}`;

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const PAD = 'px-6 md:px-16 lg:px-24';
const MONO = 'font-mono font-medium uppercase tracking-[0.06em]';

const BTN = 'inline-flex items-center justify-center gap-2 font-bold text-base md:text-lg px-7 py-4 transition-colors duration-300';
const BTN_INK = `${BTN} bg-indigo-950 text-stone-100 hover:bg-violet-700`;
const BTN_VIOLET = `${BTN} bg-violet-600 text-white hover:bg-violet-700`;
const BTN_LINE = `${BTN} border border-indigo-950 text-indigo-950 hover:bg-indigo-950 hover:text-stone-100`;
const BTN_LINE_DARK = `${BTN} border border-stone-200/60 text-stone-100 hover:border-violet-400 hover:text-violet-300`;

/** The mono bar on top of every block, like the cover and the slides: label left, folio right, thin rule under. */
const Bar: FC<{ left: ReactNode; right?: ReactNode; dark?: boolean }> = ({ left, right, dark }) => (
  <div
    className={`flex items-baseline justify-between gap-4 ${MONO} text-[10px] sm:text-[11px] md:text-[13px] leading-none pb-3 border-b ${
      dark ? 'border-stone-200/20 text-stone-300' : 'border-indigo-950/20 text-indigo-950/70'
    }`}
  >
    <span className="whitespace-nowrap">{left}</span>
    {right && <span className="text-right whitespace-nowrap">{right}</span>}
  </div>
);

const H2: FC<{ first: string; second?: string; dark?: boolean; className?: string }> = ({ first, second, dark, className }) => (
  <h2
    className={`text-[2.5rem] sm:text-5xl md:text-6xl font-black leading-[0.95] tracking-[-0.03em] ${
      dark ? 'text-stone-100' : 'text-indigo-950'
    } ${className ?? 'mb-10 md:mb-14'}`}
  >
    {first}
    {second && (
      <>
        {' '}
        <br />
        <span className={dark ? 'text-violet-400' : 'text-violet-500'}>{second}</span>
      </>
    )}
  </h2>
);

/**
 * Cell rules for a grid that is 2 columns on phones and `cols` from md up:
 * a hairline on the left of every cell but the first of its row, and a rule
 * on top of the second row on phones.
 */
const cellRule = (i: number, dark?: boolean) => {
  const line = dark ? 'border-stone-200/20' : 'border-indigo-950/20';
  const phone = `${i % 2 === 1 ? `pl-4 border-l ${line}` : ''} ${i >= 2 ? `max-md:mt-5 max-md:pt-5 max-md:border-t ${line}` : ''}`;
  const desk = i === 0 ? 'md:pl-0 md:border-l-0' : `md:pl-6 md:border-l ${line}`;
  return `${phone} ${desk}`;
};

/** The course in four figures: a big number (or word) and a small mono label under it. */
const Ficha: FC<{ items: { k: string; v: string }[] }> = ({ items }) => (
  <dl className="grid grid-cols-2 md:grid-cols-4 border-t border-indigo-950/20 pt-6">
    {items.map((it, i) => (
      <div key={it.k} className={`pr-3 flex flex-col-reverse ${cellRule(i)}`}>
        <dt className={`${MONO} mt-2 text-[11px] text-stone-600`}>{it.k}</dt>
        <dd className="text-4xl md:text-5xl font-black leading-none tracking-[-0.04em] text-indigo-950">{it.v}</dd>
      </div>
    ))}
  </dl>
);

/* ------------------------------------------------------------------ */
/* Free class signup (Kit form "Clase gratis 17 dic (web)")            */
/* ------------------------------------------------------------------ */

/**
 * Kit sends signups back with ?clase=ok (check your email) and
 * ?clase=confirmada (confirmed). Read on the client so the page stays static.
 */
type ClassStatus = 'none' | 'joined' | 'confirmed';

const useClassStatus = (): ClassStatus => {
  const [status, setStatus] = useState<ClassStatus>('none');
  useEffect(() => {
    const clase = new URLSearchParams(window.location.search).get('clase');
    if (clase === 'ok') setStatus('joined');
    if (clase === 'confirmada') setStatus('confirmed');
  }, []);
  return status;
};

const CLASS_DATE = '2026-12-17';
const CLASS_TITLE = '¿Por qué todo lo hecho con IA se ve igual? (y cómo evitarlo)';

const CLASS_ES = {
  nameLabel: 'Tu nombre',
  emailLabel: 'Tu correo',
  emailPlaceholder: 'tu@correo.com',
  button: 'Me apunto →',
  fineprint: 'Te aviso la víspera y una hora antes. Nada más.',
  privacy: 'Privacidad',
  joined: 'Casi listo. Revisa tu correo y confirma que es tuyo (si no lo ves, busca en promociones o en spam).',
  confirmed: 'Listo, te espero el jueves 17 a las 8:00 p. m. en mi Instagram. Un rato antes te escribo con el enlace 🤍',
};

/** Shown instead of the form once Kit redirects back. */
const ClassNotice: FC<{ status: Exclude<ClassStatus, 'none'>; dark?: boolean }> = ({ status, dark }) => (
  <p
    role="status"
    className={`border-l-4 border-violet-500 px-5 py-4 font-semibold leading-snug max-w-xl ${
      dark ? 'bg-stone-100 text-indigo-950' : 'bg-indigo-950 text-stone-100'
    }`}
  >
    {status === 'confirmed' ? CLASS_ES.confirmed : CLASS_ES.joined}
  </p>
);

const ClassSignup: FC<{ id: string; status: ClassStatus; dark?: boolean }> = ({ id, status, dark }) => {
  if (status !== 'none') return <ClassNotice status={status} dark={dark} />;
  const field = `min-w-0 px-4 py-3.5 focus:outline-none focus:border-violet-500 ${
    dark
      ? 'bg-indigo-950 border border-stone-200/50 text-stone-100 placeholder:text-stone-400'
      : 'bg-stone-100 border border-indigo-950/40 text-indigo-950 placeholder:text-indigo-950/40'
  }`;
  return (
    <form
      action={kitFormAction(KIT_CLASS_FORM_ID)}
      method="post"
      onSubmit={() => trackClassSignupSubmitted('curso', 'es', CLASS_DATE)}
      className="w-full max-w-2xl"
    >
      <div className="flex flex-col sm:flex-row gap-2">
        <label htmlFor={`${id}-name`} className="sr-only">{CLASS_ES.nameLabel}</label>
        <input
          id={`${id}-name`}
          type="text"
          name="fields[first_name]"
          required
          autoComplete="given-name"
          placeholder={CLASS_ES.nameLabel}
          className={`${field} sm:w-40 lg:w-44`}
        />
        <label htmlFor={`${id}-email`} className="sr-only">{CLASS_ES.emailLabel}</label>
        <input
          id={`${id}-email`}
          type="email"
          name="email_address"
          required
          autoComplete="email"
          placeholder={CLASS_ES.emailPlaceholder}
          className={`${field} flex-1`}
        />
        <button type="submit" className={`${BTN_VIOLET} py-3.5 whitespace-nowrap`}>
          {CLASS_ES.button}
        </button>
      </div>
      <p className={`mt-3 text-xs leading-snug ${dark ? 'text-stone-400' : 'text-indigo-950/60'}`}>
        {CLASS_ES.fineprint}{' '}
        <TransitionLink href="/privacidad" className={`underline underline-offset-2 ${dark ? 'hover:text-violet-300' : 'hover:text-violet-700'}`}>
          {CLASS_ES.privacy}
        </TransitionLink>
      </p>
    </form>
  );
};

/* ------------------------------------------------------------------ */
/* Price block                                                         */
/* ------------------------------------------------------------------ */

type PriceCopy = {
  label: string;
  launchLabel: string;
  openLabel: string;
  regularLabel: string;
  now: string;
  includesLabel: string;
  bullets: string[];
  /** Line under the price: until when it lasts and what comes next. */
  window: (phase: SalePhase, lang: Language) => string | null;
  beforeTitle: string;
  beforeNote: string;
  liveButton: string;
  /** Note under the buttons: opening date, plus the founder bonus while it applies. */
  note: (phase: SalePhase, lang: Language) => string | null;
  buy: (price: number) => string;
  soon: string;
  /** Pay from the Dominican Republic by bank transfer, by email (mailto). Spanish page only. */
  rd?: {
    button: string;
    subject: string;
    body: (price: number) => string;
    note: string;
  };
  gift: string;
  timezoneNote: string;
  approx?: (price: number) => string;
};

/** `signup`: the free class form, shown in the `before` phase in place of the Instagram button (Spanish page). */
/**
 * The three prices as a line: the one that applies now in violet, the ones
 * already gone struck through. Says "it goes up, and when" without a sentence.
 */
const PriceSteps: FC<{ phase: SalePhase; lang: Language }> = ({ phase, lang }) => {
  const active = phase === 'regular' ? 2 : phase === 'launch' || phase === 'open' ? 1 : 0;
  const es = lang === 'es';
  const steps = [
    { usd: PRICE_PRESALE_USD, when: es ? '17 al 23 dic' : 'Dec 17 to 23' },
    { usd: PRICE_LAUNCH_USD, when: es ? 'hasta el 25 ene' : 'until Jan 25' },
    { usd: PRICE_REGULAR_USD, when: es ? 'después' : 'after that' },
  ];
  return (
    <ol className="mt-8 grid grid-cols-3 border-t border-stone-200/20 max-w-md">
      {steps.map((st, i) => {
        const now = i === active;
        const gone = i < active;
        return (
          <li key={st.usd} className="relative pt-4">
            <span
              className={`absolute -top-[4px] left-0 w-[7px] h-[7px] rounded-full ${now ? 'bg-violet-400' : 'bg-stone-200/30'}`}
              aria-hidden
            />
            <p className={`text-2xl md:text-3xl font-black tracking-[-0.03em] leading-none ${now ? 'text-violet-300' : 'text-stone-200/40'} ${gone ? 'line-through' : ''}`}>
              {st.usd}
            </p>
            <p className={`mt-2 ${MONO} text-[10px] md:text-[11px] ${now ? 'text-stone-200' : 'text-stone-200/40'}`}>{st.when}</p>
          </li>
        );
      })}
    </ol>
  );
};

const PriceBlock: FC<{ copy: PriceCopy; phase: SalePhase | null; lang: Language; signup?: ReactNode }> = ({ copy, phase, lang, signup }) => {
  const ready = PAYHIP_COURSE_URL !== '';
  const p = phase ?? 'before';
  const price = priceForPhase(p);
  const selling = phase === 'presale' || phase === 'launch' || phase === 'open' || phase === 'regular';
  const windowLine = phase ? copy.window(p, lang) : null;
  const note = phase ? copy.note(p, lang) : null;
  const rdUrl = copy.rd ? rdMailtoUrl(copy.rd.subject, copy.rd.body(price)) : '';
  const label = phase === 'regular' ? copy.regularLabel : phase === 'open' ? copy.openLabel : phase === 'launch' ? copy.launchLabel : copy.label;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-14 lg:gap-20 text-stone-100">
      <div className="min-w-0">
        <div className={`flex items-center gap-3 ${MONO} text-[11px] md:text-xs`}>
          <span className="text-violet-400">{label}</span>
          {selling && <span className="border border-violet-400 text-violet-300 px-2 py-1 leading-none">{copy.now}</span>}
        </div>

        <p className="mt-6 text-[clamp(4.5rem,21vw,9.5rem)] font-black leading-[0.85] tracking-[-0.045em]">
          USD{' '}
          <span className="relative inline-block text-violet-400">
            {price}
            <Gotas className="text-violet-400" />
          </span>
        </p>
        {copy.approx && <p className="mt-4 font-mono text-xs text-stone-400">{copy.approx(price)}</p>}
        {phase && <PriceSteps phase={p} lang={lang} />}
        {selling && windowLine && <p className="mt-5 text-sm text-stone-300">{windowLine}</p>}

        {/* Reserved height so nothing jumps when the phase resolves on mount. */}
        <div className="mt-12 min-h-[4rem] flex flex-col gap-4">
          {phase === 'before' && (
            <>
              {signup ? (
                <>
                  <p className="text-xl md:text-2xl font-bold leading-snug tracking-[-0.01em] max-w-lg">{copy.beforeTitle}</p>
                  {signup}
                  <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer noopener" className={`inline-flex items-center gap-2 self-start ${MONO} text-[11px] md:text-xs text-violet-300 hover:text-stone-100`}>
                    <RiInstagramLine size={16} aria-hidden />
                    {copy.liveButton}
                  </a>
                </>
              ) : (
                <>
                <div className="flex flex-col gap-2">
                  <p className="text-3xl md:text-4xl font-black leading-tight tracking-[-0.02em]">{copy.beforeTitle}</p>
                  <p className="text-stone-300 text-base max-w-lg">{copy.beforeNote}</p>
                </div>
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer noopener" className={`${BTN_VIOLET} sm:self-start`}>
                  <RiInstagramLine size={22} aria-hidden />
                  {copy.liveButton}
                </a>
                </>
              )}
            </>
          )}
          {selling && (
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
              {ready ? (
                <a
                  href={PAYHIP_COURSE_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() => trackCoursePurchaseClicked(COURSE_SLUG, price, lang)}
                  className={`${BTN_VIOLET} px-9 py-5`}
                >
                  {copy.buy(price)}
                </a>
              ) : (
                <button type="button" disabled className={`${BTN_VIOLET} px-9 py-5 opacity-60 cursor-not-allowed hover:bg-violet-600`}>
                  {copy.soon}
                </button>
              )}
              {copy.rd && rdUrl && (
                <a href={rdUrl} className={`${BTN_LINE_DARK} py-5`}>
                  <RiMailLine size={20} aria-hidden />
                  {copy.rd.button}
                </a>
              )}
            </div>
          )}
          {selling && copy.rd && <p className="text-stone-300 text-sm leading-relaxed max-w-xl">{copy.rd.note}</p>}
        </div>

        {note && <p className="mt-10 border-l border-violet-400/60 pl-4 text-stone-300 text-sm leading-relaxed max-w-md">{note}</p>}
      </div>

      <div className="min-w-0 lg:pt-1">
        <p className={`${MONO} text-[11px] md:text-xs text-stone-400 pb-3 border-b border-stone-200/20`}>{copy.includesLabel}</p>
        <ul>
          {copy.bullets.map((b) => (
            <li key={b} className="flex items-start gap-3 py-3 border-b border-stone-200/10 text-base leading-snug text-stone-200">
              <RiCheckLine className="text-violet-400 shrink-0 mt-0.5" size={18} aria-hidden />
              {b}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-stone-400 text-sm leading-relaxed">{copy.gift}</p>
        <p className="mt-4 font-mono text-[11px] text-stone-400">{copy.timezoneNote}</p>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Spanish: the full sales page                                        */
/* ------------------------------------------------------------------ */

const PRICE_ES: PriceCopy = {
  label: 'Preventa de fundador',
  launchLabel: 'Antes de abrir',
  openLabel: 'Precio de apertura',
  regularLabel: 'Precio',
  now: 'Ahora',
  includesLabel: 'Lo que te llevas',
  bullets: [
    `${VIDEO_COUNT} lecciones cortas en ${MODULE_COUNT} módulos, casi cuatro horas de video`,
    'Plantillas, skills y La Mecedora',
    'Comunidad de alumnos en Telegram',
    'Dudas por correo',
    `Mentoría 1 a 1 a ${formatUsd(MENTORSHIP_STUDENT_PRICE_USD)} (en vez de ${MENTORSHIP_PRICE_USD})`,
  ],
  window: (phase, lang) => {
    if (phase === 'before') return `Del 17 al ${formatDeadline(PRESALE_ENDS_AT, lang)}; después, ${formatUsd(PRICE_LAUNCH_USD)}.`;
    if (phase === 'presale') return `Hasta el ${formatDeadline(PRESALE_ENDS_AT, lang)}; después, ${formatUsd(PRICE_LAUNCH_USD)}.`;
    if (phase === 'launch' || phase === 'open') return `Hasta el ${formatDeadline(REGULAR_PRICE_AT, lang)}; después, ${formatUsd(PRICE_REGULAR_USD)}.`;
    return null;
  },
  beforeTitle: 'La preventa abre el jueves 17, al final de la clase gratis.',
  beforeNote: 'Clase gratis por Instagram Live, a las 8:00 p. m. (hora de RD): “¿Por qué todo lo hecho con IA se ve igual? (y cómo evitarlo)”. Al final abro la preventa.',
  liveButton: 'O activa el recordatorio en Instagram →',
  note: (phase, lang) => {
    const opens = formatDay(COURSE_OPENS_AT, lang);
    if (phase === 'before' || phase === 'presale')
      return `Abre completo el martes ${opens}. Si compras en la preventa, intento abrirte los módulos 0.5 a 2.5 el lunes ${formatDay(FOUNDER_BONUS_AT, lang)}. Si no llego, te aviso.`;
    if (phase === 'launch') return `El curso abre completo el martes ${opens}. Si compras ahora, ese día entras con todo.`;
    if (phase === 'open') return 'El curso ya está abierto: entras a todo en cuanto compras.';
    return null;
  },
  buy: (price) => `Comprar en Payhip · ${formatUsd(price)} →`,
  soon: 'Muy pronto',
  rd: {
    button: 'Pagar desde RD',
    subject: `Pagar desde RD · ${COURSE_NAME}`,
    body: (price) =>
      `Hola, Molly. Quiero el curso “${COURSE_NAME}” (${formatUsd(price)}) y voy a pagar desde RD por transferencia.\n\nMi nombre: \nEs para mí o para regalar (si es regalo, el correo de la otra persona): \nCódigo, si tengo: \n\n¿Me pasas los datos y el monto en pesos de hoy?`,
    note: 'Desde RD pagas en pesos, por transferencia al Banco Popular, a la tasa de venta del Banco Central del día. Me escribes a hola@mollyyllom.com, te paso los datos y el monto, me mandas el comprobante por correo y te doy acceso.',
  },
  gift: '¿Conoces a alguien que diseña? Regálaselo. Escríbeme antes de pagar y el acceso le llega a esa persona.',
  timezoneNote: 'Hora de Santo Domingo y Puerto Rico. Precio en USD; los pesos son aproximados.',
  approx: (price) => `unos ${formatDop(approxDop(price))} (aprox.)`,
};

const isVideo = (src: string) => src.endsWith('.mp4');

/**
 * A feed reel: the poster sits underneath as a regular image, and the looping
 * muted video paints over it once it has a frame. ProtectedImage has no poster
 * prop, so stacking keeps the shared component untouched.
 */
const Reel: FC<{ item: ShowcaseItem; priority?: boolean; sizes: string }> = ({ item, priority, sizes }) => (
  <>
    {item.poster && <ProtectedImage src={item.poster} alt="" fill sizes={sizes} className="object-cover" priority={priority} />}
    <div className="absolute inset-0">
      <ProtectedImage src={item.src} alt={item.alt} fill className="object-cover" priority={priority} />
    </div>
  </>
);

/** Fig. 1 of the cover, made real: the MOLLIKEA reel in a hairline frame, with its manual-style caption. */
const HeroFigure: FC<{ caption: string }> = ({ caption }) => {
  const reel = SHOWCASE.find((g) => g.items.some((i) => isVideo(i.src)))!.items[0];
  return (
    <figure className="w-[190px] sm:w-[220px] lg:w-[230px] shrink-0">
      <div className="relative aspect-[9/16] border border-indigo-950 bg-indigo-950 overflow-hidden">
        <Reel item={reel} priority sizes="240px" />
      </div>
      <figcaption className={`mt-3 flex items-center gap-2.5 whitespace-nowrap ${MONO} text-[11px] text-indigo-950`}>
        <span className="block w-5 h-px bg-indigo-950 shrink-0" aria-hidden />
        {caption}
      </figcaption>
    </figure>
  );
};

/** One line under the hero that follows the sale: the Live, the open presale, the opening date. */
const PhaseChip: FC<{ phase: SalePhase | null }> = ({ phase }) => {
  const text =
    phase === 'before'
      ? 'Clase gratis · jue 17 dic · 8:00 p. m.'
      : phase === 'presale'
        ? `Preventa abierta · ${formatUsd(priceForPhase('presale'))} hasta el miércoles 23, 8:00 p. m.`
        : phase === 'launch'
          ? `El curso abre el martes ${formatDay(COURSE_OPENS_AT, 'es')}`
          : phase === 'open'
            ? `Ya abrió · ${formatUsd(priceForPhase('open'))} hasta el lunes 25 de enero, 8:00 p. m.`
            : null;
  if (!text) return null;
  return (
    <p className={`inline-flex items-center gap-2.5 ${MONO} text-[11px] md:text-xs text-violet-700`}>
      <Gota className="w-2 h-auto text-violet-600 shrink-0" />
      {text}
    </p>
  );
};

const H1_SIZE = 'text-[19vw] md:text-[14vw] lg:text-[min(11vw,10.5rem)]';

const Hero: FC<{
  top: [string, string];
  subtitle: string;
  figure: string;
  ficha: { k: string; v: string }[];
  children: ReactNode;
}> = ({ top, subtitle, figure, ficha, children }) => (
  <section className={`bg-stone-200 text-indigo-950 ${PAD} pt-10 pb-14 md:pt-14 md:pb-20`}>
    <div className="max-w-6xl mx-auto">
      <motion.div {...fadeUp(0)}>
        <Bar left={top[0]} right={<span className="text-violet-700">{top[1]}</span>} />
      </motion.div>
      <div className="mt-12 md:mt-16 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-12 lg:gap-16">
        <div className="min-w-0">
          <motion.h1 className={`${H1_SIZE} font-black leading-[0.86] tracking-[-0.045em]`} {...fadeUp(0.08)}>
            <CourseWordmark />
          </motion.h1>
          <motion.p className="mt-8 text-2xl sm:text-3xl md:text-4xl font-medium leading-tight tracking-[-0.01em]" {...fadeUp(0.15)}>
            {subtitle}
          </motion.p>
          <motion.div {...fadeUp(0.22)}>{children}</motion.div>
        </div>
        {/* Desktop only: on phones the feed right below already shows the work. */}
        <motion.div className="hidden lg:block lg:mt-4" {...fadeUp(0.3)}>
          <HeroFigure caption={figure} />
        </motion.div>
      </div>
      <motion.div className="mt-14 md:mt-20" {...fadeUp(0.35)}>
        <Ficha items={ficha} />
      </motion.div>
    </div>
  </section>
);

const FICHA_ES = [
  { k: 'De video (casi)', v: DURATION.short },
  { k: 'Lecciones cortas', v: `${VIDEO_COUNT}` },
  { k: 'Módulos', v: `${MODULE_COUNT}` },
  { k: 'Con Claude Code', v: 'Mac' },
];

const Section: FC<{ id?: string; dark?: boolean; n: number; label: string; className?: string; children: ReactNode }> = ({
  id,
  dark,
  n,
  label,
  className,
  children,
}) => (
  <section
    id={id}
    className={`${dark ? 'bg-indigo-950 text-stone-100' : 'bg-stone-200 text-indigo-950'} ${PAD} py-20 md:py-28 scroll-mt-20 ${className ?? ''}`}
  >
    <div className="max-w-6xl mx-auto">
      <Bar dark={dark} left={`${String(n).padStart(2, '0')} · ${label}`} />
      <div className="mt-10 md:mt-16">{children}</div>
    </div>
  </section>
);

/** Icons for INCLUDES, in the same order (copy.ts). */
const INCLUDE_ICONS: IconType[] = [
  RiLayoutMasonryLine, // Plantillas
  RiFileTextLine, // CLAUDE.md
  RiMagicLine, // Skills
  RiChatQuoteLine, // Prompts
  RiQuillPenLine, // Cláusulas
  RiBook2Line, // Glosario
  RiCake3Line, // La Mecedora (panadería)
  RiFlag2Line, // Proyecto final
  RiLiveLine, // En vivo al mes
];

/** Icons for HOW: Grabado, A tu ritmo, Dudas por correo, Comunidad en Telegram. */
const HOW_ICONS: IconType[] = [RiPlayCircleLine, RiTimeLine, RiMailLine, RiTelegramLine];

/**
 * The four big steps as a line with stations: a rule that runs across (down on
 * phones), a dot per step and the last one in violet. Reads at a glance, before the words.
 */
const PathLine: FC = () => (
  <ol className="relative grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-6 pl-8 md:pl-0 md:pt-10">
    <span className="absolute left-[7px] top-2 bottom-2 w-px bg-stone-200/25 md:left-0 md:right-0 md:top-[7px] md:bottom-auto md:w-auto md:h-px" aria-hidden />
    {PATH.map((step, i) => {
      const last = i === PATH.length - 1;
      return (
        <motion.li key={step.title} className="relative flex flex-col gap-2 md:pr-6" {...fadeUpView(i * 0.08)}>
          <span
            className={`absolute -left-8 top-1.5 md:left-0 md:-top-10 w-[15px] h-[15px] rounded-full border ${
              last ? 'bg-violet-500 border-violet-500' : 'bg-indigo-950 border-stone-200/70'
            }`}
            aria-hidden
          />
          <span className={`${MONO} text-[11px] text-violet-400`}>{String(i + 1).padStart(2, '0')}</span>
          <h3 className="text-2xl md:text-3xl font-black leading-none tracking-[-0.02em]">{step.title}</h3>
          <p className="text-stone-400 text-sm leading-snug max-w-[16rem]">{step.line}</p>
        </motion.li>
      );
    })}
  </ol>
);

const NO_SCROLLBAR = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

const SpanishPage: FC<{ phase: SalePhase | null; classStatus: ClassStatus }> = ({ phase, classStatus }) => (
  <>
    <Hero top={['Curso · con Molly Yllom', 'Tú diriges. La IA suda.']} subtitle={COURSE_SUBTITLE} figure="Fig. 1 · La IA, trabajando" ficha={FICHA_ES}>
      <div className="mt-10 md:mt-12 flex flex-col items-start gap-4">
        <PhaseChip phase={phase} />
        {phase === 'before' ? (
          <>
            <p className="text-xl md:text-2xl font-semibold leading-snug tracking-[-0.01em] max-w-xl">{CLASS_TITLE}</p>
            <ClassSignup id="clase-hero" status={classStatus} />
            <a href="#precio" className={`mt-2 ${MONO} text-[11px] md:text-xs text-indigo-950/60 hover:text-violet-700`}>
              Ver precio y fechas ↓
            </a>
          </>
        ) : (
          <a href="#precio" className={BTN_INK}>
            Ver precio y fechas ↓
          </a>
        )}
      </div>
    </Hero>

    {/* 01 · The proof: her own feed */}
    <Section n={1} label="La prueba" className="pt-0 md:pt-0">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-20 items-start">
        <motion.div {...fadeUpView(0)}>
          <H2 first="Ya lo viste," second="aunque no lo sabías" className="mb-6" />
          <p className="text-indigo-950/80 text-lg leading-relaxed max-w-md">
            Todo mi feed desde noviembre lo hice dirigiendo a la IA. Yo dirigí, la IA ejecutó.
          </p>
          <dl className="mt-10 grid grid-cols-2 border-t border-indigo-950 pt-4 max-w-md">
            <div className="pr-3">
              <dt className={`${MONO} text-[11px] text-stone-600`}>Piezas</dt>
              <dd className="mt-1 text-5xl font-black tracking-[-0.03em] leading-none">27</dd>
              <dd className="mt-2 text-sm text-indigo-950/80">en un mes</dd>
            </div>
            <div className="pl-5 border-l border-indigo-950/20">
              <dt className={`${MONO} text-[11px] text-stone-600`}>Horas</dt>
              <dd className="mt-1 text-5xl font-black tracking-[-0.03em] leading-none">45</dd>
              <dd className="mt-2 text-sm text-indigo-950/80">unas, dirigiendo a la IA</dd>
            </div>
          </dl>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer noopener" className={`inline-block mt-8 ${MONO} text-sm text-violet-700 hover:text-indigo-950`}>
            @holasoymolly →
          </a>
        </motion.div>
        <motion.div className="grid grid-cols-3 gap-1 md:gap-1.5" {...fadeUpView(0.1)} aria-label="Cuadrícula del feed de @holasoymolly">
          {FEED_GRID.map((piece) => (
            <div key={piece.src} className="relative aspect-[4/5] overflow-hidden bg-white">
              <ProtectedImage
                src={piece.src}
                alt={piece.alt}
                fill
                sizes="(min-width: 1024px) 200px, 33vw"
                className="object-cover transition-transform duration-500 hover:scale-[1.03]"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </Section>

    {/* 02 · Course path (ink block 1 of 2) */}
    <Section id="temario" dark n={2} label="El camino">
      <motion.div {...fadeUpView(0)}>
        <H2 dark first="De la estrategia" second="a la campaña" />
      </motion.div>
      <PathLine />

      <details className="group mt-14">
        <summary className={`${BTN_LINE_DARK} cursor-pointer list-none text-base md:text-base py-3 [&::-webkit-details-marker]:hidden`}>
          Ver el temario completo
          <RiArrowDownSLine size={20} className="transition-transform duration-300 group-open:rotate-180" aria-hidden />
        </summary>
        <p className={`${MONO} text-[11px] text-stone-400 mt-8 mb-2`}>
          Todo se abre junto el 12 de enero · {VIDEO_COUNT} lecciones
        </p>
        <ol className="grid grid-cols-1 md:grid-cols-2 md:gap-x-12">
          {MODULES.map((m) => (
            <li key={m.number} className="flex items-baseline gap-4 py-3 border-b border-stone-200/15">
              <span className={`${MONO} text-xs text-violet-400 w-10 shrink-0`}>{m.number}</span>
              <span className="flex-1 min-w-0 text-stone-100 font-medium leading-snug">{m.title}</span>
              <span className="font-mono text-[11px] text-stone-400 shrink-0">{m.videos} {m.videos === 1 ? 'lección' : 'lecciones'}</span>
            </li>
          ))}
        </ol>
      </details>
    </Section>

    {/* 03 · What you'll be able to make: Molly's own pieces, by kind, no process. */}
    <Section n={3} label="Lo que vas a poder hacer" className="overflow-hidden">
      <motion.div {...fadeUpView(0)}>
        <H2 first="Esto lo hice yo." second="Después, lo haces tú." />
      </motion.div>
      <div className="flex flex-col gap-10 md:flex-row md:flex-wrap md:gap-x-8 md:gap-y-12">
        {SHOWCASE.map((group, g) => (
          <motion.div key={group.label} className="flex flex-col gap-3 min-w-0" {...fadeUpView(Math.min(g * 0.05, 0.25))}>
            <p className={`${MONO} text-[11px] text-indigo-950`}>{group.label}</p>
            <div className={`flex gap-2 overflow-x-auto snap-x snap-mandatory scroll-px-6 -mx-6 px-6 md:mx-0 md:px-0 md:scroll-px-0 md:overflow-visible ${NO_SCROLLBAR}`}>
              {group.items.map((item) => (
                <div
                  key={item.src}
                  className={`relative snap-start shrink-0 h-[300px] md:h-[210px] lg:h-[240px] overflow-hidden bg-white ring-1 ring-indigo-950/10 ${
                    isVideo(item.src) ? 'aspect-[9/16]' : 'aspect-[4/5]'
                  }`}
                >
                  {isVideo(item.src) ? (
                    <Reel item={item} sizes="(min-width: 1024px) 135px, 170px" />
                  ) : (
                    <ProtectedImage src={item.src} alt={item.alt} fill sizes="(min-width: 1024px) 192px, 240px" className="object-cover" />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </Section>

    {/* 04 · What's included */}
    <Section n={4} label="Qué incluye" className="pt-0 md:pt-0">
      <motion.div {...fadeUpView(0)}>
        <H2 first="Los videos, y lo que" second="te llevas a tu estudio" />
      </motion.div>
      <ul className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-10 gap-y-10 md:gap-y-12">
        {INCLUDES.map((item, i) => {
          const Icon = INCLUDE_ICONS[i] ?? RiCheckLine;
          return (
            <motion.li key={item.title} className="flex flex-col gap-3" {...fadeUpView(Math.min(i * 0.04, 0.3))}>
              <Icon size={28} className="text-violet-600" aria-hidden />
              <h3 className="font-bold text-base md:text-lg leading-snug">{item.title}</h3>
              <p className="-mt-2 text-indigo-950/60 text-sm leading-snug">{item.line}</p>
            </motion.li>
          );
        })}
      </ul>
      <ul className={`mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-indigo-950/20 pt-6 ${MONO} text-[11px] md:text-xs`}>
        {HOW.map((label, i) => {
          const Icon = HOW_ICONS[i] ?? RiCheckLine;
          return (
            <li key={label} className="flex items-center gap-2.5">
              <Icon size={18} className="text-violet-700 shrink-0" aria-hidden />
              {label}
            </li>
          );
        })}
      </ul>
    </Section>

    {/* 05 · Who it is for */}
    <Section n={5} label="Para quién" className="pt-0 md:pt-0">
      <motion.div {...fadeUpView(0)}>
        <H2 first="¿Es para ti?" second="Mira la lista" />
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
        {[
          { title: 'Sí, si…', items: FOR_YOU, Icon: RiCheckLine, iconClass: 'text-violet-700' },
          { title: 'No, si…', items: NOT_FOR_YOU, Icon: RiCloseLine, iconClass: 'text-stone-600' },
        ].map((col, c) => (
          <motion.div key={col.title} {...fadeUpView(c * 0.08)}>
            <p className={`${MONO} text-xs md:text-[13px] pb-3 border-b border-indigo-950/40`}>{col.title}</p>
            <ul>
              {col.items.map((item) => (
                <li key={item} className="flex items-start gap-3 py-3.5 border-b border-indigo-950/10 text-base md:text-lg leading-snug">
                  <col.Icon size={20} className={`shrink-0 mt-1 ${col.iconClass}`} aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
      <p className="text-indigo-950/75 text-base mt-6">Necesitas el plan Pro de Claude: USD 20 al mes.</p>
    </Section>

    {/* 06 · About */}
    <Section n={6} label="Quién soy" className="pt-0 md:pt-0">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 md:gap-16 items-end">
        <figure>
          <div className="relative aspect-[4/3] md:aspect-[4/5] overflow-hidden bg-indigo-950">
            <ProtectedImage
              src="/img/molly/molly2.webp"
              alt="Molly Yllom"
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              quality={90}
              className="object-cover"
              style={{ objectPosition: 'center 40%' }}
            />
          </div>
          <figcaption className={`mt-3 flex items-center gap-3 ${MONO} text-[11px]`}>
            <span className="block w-8 h-px bg-indigo-950 shrink-0" aria-hidden />
            Fig. 2 · La que dirige
          </figcaption>
        </figure>
        <motion.div className="md:pb-10" {...fadeUpView(0)}>
          <H2 first="Soy Molly." className="mb-6" />
          <p className="text-indigo-950/80 text-lg md:text-xl leading-relaxed max-w-md">
            Más de 17 años en diseño y dirección de arte, desde Santo Domingo. Este es el método que uso con mis clientes.
          </p>
        </motion.div>
      </div>
    </Section>

    {/* 07 · Price (ink block 2 of 2) */}
    <Section id="precio" dark n={7} label="Precio">
      <motion.div {...fadeUpView(0)}>
        <H2 dark first="Lo que cuesta," second="y hasta cuándo" />
      </motion.div>
      <motion.div {...fadeUpView(0.08)}>
        <PriceBlock copy={PRICE_ES} phase={phase} lang="es" signup={<ClassSignup id="clase-precio" status={classStatus} dark />} />
      </motion.div>
    </Section>

    {/* Mentorship upsell */}
    <section className={`bg-stone-200 ${PAD} pt-10 md:pt-12`}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <p className="text-lg text-indigo-950/80">
          <span className="text-indigo-950 font-bold">¿Quieres que revise tu proyecto?</span> Mentoría 1 a 1: USD{' '}
          {MENTORSHIP_STUDENT_PRICE_USD} para alumnos (en vez de {MENTORSHIP_PRICE_USD}).
        </p>
        <TransitionLink href="/contacto" className={`${BTN_LINE} self-start md:self-auto shrink-0 py-3 text-base md:text-base whitespace-nowrap`}>
          Ver la mentoría →
        </TransitionLink>
      </div>
    </section>

    {/* 08 · FAQ */}
    <Section n={8} label="Preguntas" className="pt-14 md:pt-16">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6 lg:gap-16">
        <motion.div {...fadeUpView(0)}>
          <H2 first="Lo que me" second="suelen preguntar" className="mb-4 lg:text-5xl" />
        </motion.div>
        <div>
          {FAQ_ES.map((item) => (
            <details key={item.q} className="group border-b border-indigo-950/20 first:border-t first:border-indigo-950">
              <summary className="cursor-pointer list-none flex items-start justify-between gap-6 py-5 text-indigo-950 font-bold text-lg leading-snug [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="font-mono font-normal text-violet-700 text-2xl leading-none transition-transform duration-300 group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="text-indigo-950/80 text-base leading-relaxed pb-6 max-w-2xl">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  </>
);

/* ------------------------------------------------------------------ */
/* English: short version, the course itself is in Spanish             */
/* ------------------------------------------------------------------ */

const PRICE_EN: PriceCopy = {
  label: 'Founders presale',
  launchLabel: 'Before it opens',
  openLabel: 'Opening price',
  regularLabel: 'Price',
  now: 'Now',
  includesLabel: 'What you get',
  bullets: [
    `${VIDEO_COUNT} short lessons in ${MODULE_COUNT} modules, almost four hours of video`,
    'Templates, skills and a sample brand',
    'Student community on Telegram',
    'Email support',
  ],
  window: (phase, lang) => {
    if (phase === 'before') return `From December 17 until ${formatDeadline(PRESALE_ENDS_AT, lang)}; then ${formatUsd(PRICE_LAUNCH_USD)}.`;
    if (phase === 'presale') return `Until ${formatDeadline(PRESALE_ENDS_AT, lang)}; then ${formatUsd(PRICE_LAUNCH_USD)}.`;
    if (phase === 'launch' || phase === 'open') return `Until ${formatDeadline(REGULAR_PRICE_AT, lang)}; then ${formatUsd(PRICE_REGULAR_USD)}.`;
    return null;
  },
  beforeTitle: 'Presale opens on Thursday, December 17, in the Live.',
  beforeNote: 'Free class on Instagram Live, 8:00 PM Santo Domingo time (in Spanish): “Why does everything made with AI look the same? (and how to avoid it).” The presale opens at the end.',
  liveButton: 'Set a reminder on Instagram →',
  note: (phase, lang) => {
    const opens = formatDay(COURSE_OPENS_AT, lang);
    if (phase === 'before' || phase === 'presale')
      return `The full course opens on Tuesday, ${opens}. Founders bonus: if you buy in the presale, I plan to open modules 0.5 to 2.5 early, on Monday, ${formatDay(FOUNDER_BONUS_AT, lang)}, if the editing is done in time. If it isn't, I'll let you know.`;
    if (phase === 'launch') return `The full course opens on Tuesday, ${opens}. Buy now and you get everything that day.`;
    if (phase === 'open') return 'The course is open: you get everything as soon as you buy.';
    return null;
  },
  buy: (price) => `Buy on Payhip · ${formatUsd(price)} →`,
  soon: 'Coming soon',
  gift: 'Know someone who designs? Give it as a gift: message me before paying and access goes straight to them.',
  timezoneNote: 'Santo Domingo and Puerto Rico time (AST, UTC-4).',
};

const FICHA_EN = [
  { k: 'Of video (almost)', v: DURATION.short },
  { k: 'Short lessons', v: `${VIDEO_COUNT}` },
  { k: 'Modules', v: `${MODULE_COUNT}` },
  { k: 'With Claude Code', v: 'Mac' },
];

const EnglishPage: FC<{ phase: SalePhase | null }> = ({ phase }) => {
  const router = useRouter();
  // Pinned to Spanish on purpose: TransitionLink would keep the reader under /en.
  const goToSpanish = () => startTransition(() => router.push('/talleres/que-la-ia-sude'));

  return (
    <>
      <Hero top={[EN.label, 'You direct. AI sweats.']} subtitle={COURSE_SUBTITLE_EN} figure="Fig. 1 · AI, at work" ficha={FICHA_EN}>
        <p className="mt-5 text-lg md:text-xl leading-snug text-indigo-950/80 max-w-xl">{EN.line}</p>
        <p className="mt-4 font-semibold max-w-xl">{EN.spanishNote}</p>
        <div className="mt-8">
          <button type="button" onClick={goToSpanish} className={`${BTN_LINE} cursor-pointer`}>
            {EN.readSpanish}
          </button>
        </div>
      </Hero>

      <section id="precio" className={`bg-indigo-950 text-stone-100 ${PAD} py-16 md:py-24`}>
        <div className="max-w-6xl mx-auto">
          <Bar dark left="Price" />
          <div className="mt-10 md:mt-14">
            <motion.div {...fadeUpView(0)}>
              <H2 dark first="What it costs," second="and until when" />
            </motion.div>
            <PriceBlock copy={PRICE_EN} phase={phase} lang="en" />
          </div>
        </div>
      </section>
    </>
  );
};

export const CoursePage: FC = () => {
  const { lang } = useLanguage();
  const phase = useSalePhase();
  const classStatus = useClassStatus();

  return (
    <div>
      <Header hideOnScroll />
      {lang === 'es' ? <SpanishPage phase={phase} classStatus={classStatus} /> : <EnglishPage phase={phase} />}
      <Footer />
    </div>
  );
};
