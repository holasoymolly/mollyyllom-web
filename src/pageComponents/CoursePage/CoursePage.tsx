'use client';

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProtectedImage } from "@/components/ProtectedImage";
import { TransitionLink } from "@/components/TransitionLink";
import { FC, ReactNode, startTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  RiArrowDownSLine,
  RiBookOpenLine,
  RiCake3Line,
  RiCheckLine,
  RiCloseLine,
  RiCodeSSlashLine,
  RiCompass3Line,
  RiFileTextLine,
  RiFlagLine,
  RiGiftLine,
  RiGlobalLine,
  RiImageLine,
  RiInstagramLine,
  RiMagicLine,
  RiMailLine,
  RiMegaphoneLine,
  RiPenNibLine,
  RiScales3Line,
  RiTelegramLine,
  RiTimeLine,
  RiVideoLine,
} from "react-icons/ri";
import { useLanguage } from "@/context/LanguageContext";
import type { Language } from "@/i18n/translations";
import { trackCoursePurchaseClicked } from "@/lib/analytics";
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
import { EN, FAQ_ES, FEED_GRID, FOR_YOU, HOW, INCLUDES, MODULE_COUNT, MODULES, NOT_FOR_YOU, PATH, SHOWCASE, ShowcaseItem, TOTAL_MINUTES } from "./copy";

const COURSE_SLUG = 'diseno-con-ia';
const INSTAGRAM_URL = 'https://www.instagram.com/holasoymolly';
const HOURS = Math.round(TOTAL_MINUTES / 60);

const ICONS: Record<string, IconType> = {
  strategy: RiCompass3Line,
  logo: RiPenNibLine,
  web: RiGlobalLine,
  campaign: RiMegaphoneLine,
  templates: RiFileTextLine,
  claude: RiCodeSSlashLine,
  skills: RiMagicLine,
  prompts: RiImageLine,
  clauses: RiScales3Line,
  glossary: RiBookOpenLine,
  example: RiCake3Line,
  final: RiFlagLine,
  video: RiVideoLine,
  pace: RiTimeLine,
  mail: RiMailLine,
  telegram: RiTelegramLine,
};

const ease = [0.25, 0.1, 0.25, 1] as const;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

const fadeUpView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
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

const Kicker: FC<{ children: ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <p className={`${dark ? 'text-violet-400' : 'text-violet-500'} text-xs font-bold tracking-[0.3em] uppercase mb-4`}>
    {children}
  </p>
);

const H2: FC<{ first: string; second: string; dark?: boolean; className?: string }> = ({ first, second, dark, className }) => (
  <h2 className={`text-4xl sm:text-5xl font-black leading-tight ${dark ? 'text-stone-200' : 'text-indigo-950'} ${className ?? 'mb-12 md:mb-16'}`}>
    {first}
    <br />
    <span className={dark ? 'text-violet-400' : 'text-violet-500'}>{second}</span>
  </h2>
);

/** Big-number strip under the hero. Only figures that exist in the course docs. */
const Stats: FC<{ items: { value: string; label: string }[] }> = ({ items }) => (
  <section className={`bg-violet-500 ${PAD} py-12 md:py-14`}>
    <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6">
      {items.map((s, i) => (
        <motion.div key={s.label} className="flex flex-col gap-1" {...fadeUpView(i * 0.06)}>
          <span className="text-stone-200 text-5xl md:text-6xl font-black tracking-tight leading-none">{s.value}</span>
          <span className="text-indigo-950 text-xs font-bold tracking-[0.2em] uppercase">{s.label}</span>
        </motion.div>
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Price card                                                          */
/* ------------------------------------------------------------------ */

type PriceCopy = {
  label: string;
  launchLabel: string;
  openLabel: string;
  regularLabel: string;
  now: string;
  bullets: string[];
  /** Line under the price: until when it lasts and what comes next. */
  window: (phase: SalePhase, lang: Language) => string | null;
  beforeTitle: string;
  beforeNote: string;
  liveButton: string;
  /** Box under the buttons: opening date, plus the founder bonus while it applies. */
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

const PriceCard: FC<{ copy: PriceCopy; phase: SalePhase | null; lang: Language }> = ({ copy, phase, lang }) => {
  const ready = PAYHIP_COURSE_URL !== '';
  const p = phase ?? 'before';
  const price = priceForPhase(p);
  const selling = phase === 'presale' || phase === 'launch' || phase === 'open' || phase === 'regular';
  const windowLine = phase ? copy.window(p, lang) : null;
  const note = phase ? copy.note(p, lang) : null;
  const rdUrl = copy.rd ? rdMailtoUrl(copy.rd.subject, copy.rd.body(price)) : '';

  return (
    <div className="bg-indigo-950 text-stone-200 rounded-3xl p-8 md:p-12 max-w-3xl mx-auto text-left shadow-[0_30px_80px_-30px_rgba(30,27,75,0.6)]">
      <div className="flex items-center justify-between gap-4 mb-4">
        <span className="text-violet-400 text-xs font-bold tracking-[0.25em] uppercase">{phase === 'regular' ? copy.regularLabel : phase === 'open' ? copy.openLabel : phase === 'launch' ? copy.launchLabel : copy.label}</span>
        {selling && (
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase bg-violet-500 text-stone-200 px-3 py-1 rounded-full">
            {copy.now}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-2">
        <span className="text-6xl md:text-7xl font-black tracking-tight leading-none">{formatUsd(price)}</span>
        {copy.approx && <span className="font-mono text-xs text-slate-400">{copy.approx(price)}</span>}
      </div>
      {windowLine && <p className="text-slate-300 text-base">{windowLine}</p>}
      <div className="mb-8" />

      <ul className="flex flex-col gap-3 mb-10">
        {copy.bullets.map((b) => (
          <li key={b} className="flex items-center gap-3 text-stone-200 text-lg">
            <RiCheckLine className="text-violet-400 shrink-0" size={22} aria-hidden />
            {b}
          </li>
        ))}
      </ul>

      {/* Reserved height so nothing jumps when the phase resolves on mount. */}
      <div className="min-h-[4rem] flex flex-col gap-4">
        {phase === 'before' && (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-3xl md:text-4xl font-black tracking-tight">{copy.beforeTitle}</p>
              <p className="text-slate-400 text-base">{copy.beforeNote}</p>
            </div>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center justify-center gap-2 sm:self-start bg-violet-500 text-stone-200 font-bold text-lg px-8 py-4 rounded-full transition-colors duration-300 hover:bg-violet-400"
            >
              <RiInstagramLine size={22} aria-hidden />
              {copy.liveButton}
            </a>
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
                className="text-center bg-violet-500 text-stone-200 font-bold text-lg px-10 py-5 rounded-full transition-colors duration-300 hover:bg-violet-400"
              >
                {copy.buy(price)}
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="bg-violet-500 text-stone-200 font-bold text-lg px-10 py-5 rounded-full opacity-60 cursor-not-allowed"
              >
                {copy.soon}
              </button>
            )}
            {copy.rd && rdUrl && (
              <a
                href={rdUrl}
                className="inline-flex items-center justify-center gap-2 border border-stone-200/30 text-stone-200 font-bold text-lg px-8 py-5 rounded-full transition-colors duration-300 hover:border-violet-400 hover:text-violet-400"
              >
                <RiMailLine size={22} aria-hidden />
                {copy.rd.button}
              </a>
            )}
          </div>
        )}
        {selling && copy.rd && (
          <p className="text-slate-400 text-sm leading-relaxed max-w-xl">{copy.rd.note}</p>
        )}
      </div>

      {note && (
        <p className="mt-6 bg-violet-500/15 border border-violet-400/40 rounded-2xl px-5 py-4 text-stone-200 font-semibold leading-snug">
          {note}
        </p>
      )}

      <p className="mt-8 pt-6 border-t border-stone-200/10 flex items-center gap-3 text-slate-300">
        <RiGiftLine className="text-violet-400 shrink-0" size={22} aria-hidden />
        {copy.gift}
      </p>
      <p className="mt-3 font-mono text-[11px] text-slate-500">{copy.timezoneNote}</p>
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
  bullets: [
    `Unas ${HOURS} horas de video, en ${MODULE_COUNT} módulos`,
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
  beforeTitle: 'La preventa abre el jueves 17 en el Live.',
  beforeNote: 'Clase gratis por Instagram Live, a las 8:00 p. m. (hora de RD). Te enseño el método con un caso real y, al final, abro la preventa.',
  liveButton: 'Activa el recordatorio en Instagram →',
  note: (phase, lang) => {
    const opens = formatDay(COURSE_OPENS_AT, lang);
    if (phase === 'before' || phase === 'presale')
      return `El curso abre completo el martes ${opens}. Bono de fundador: si compras en la preventa, mi idea es abrirte antes los módulos 0.5 a 2.5, el lunes ${formatDay(FOUNDER_BONUS_AT, lang)}, si termino de editarlos a tiempo. Si no llego, te aviso.`;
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
      `Hola, Molly. Quiero el curso «${COURSE_NAME}» (${formatUsd(price)}) y voy a pagar desde RD por transferencia.\n\nMi nombre: \nEs para mí o para regalar (si es regalo, el correo de la otra persona): \nCódigo, si tengo: \n\n¿Me pasas los datos y el monto en pesos de hoy?`,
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
    {item.poster && (
      <ProtectedImage src={item.poster} alt="" fill sizes={sizes} className="object-cover" priority={priority} />
    )}
    <div className="absolute inset-0">
      <ProtectedImage src={item.src} alt={item.alt} fill className="object-cover" priority={priority} />
    </div>
  </>
);

/** The hero's phone: the MOLLIKEA reel in a frame, a feed cover tilted behind it. */
const HeroPhone: FC = () => {
  const reel = SHOWCASE.find((g) => g.items.some((i) => isVideo(i.src)))!.items[0];
  return (
    <div className="relative mx-auto -translate-x-8 lg:translate-x-0 w-[200px] sm:w-[230px] lg:w-[250px] shrink-0">
      <div className="absolute -right-[34%] top-[18%] w-[74%] aspect-[4/5] rotate-[9deg] rounded-xl overflow-hidden shadow-2xl ring-1 ring-stone-200/10">
        <ProtectedImage src="/img/talleres/feed/pbuy-1.webp" alt="Tome su turno, Q1 2027" fill sizes="200px" className="object-cover" />
      </div>
      <div className="relative aspect-[9/16] rounded-[2.2rem] border-[7px] border-stone-200/15 bg-black overflow-hidden shadow-[0_40px_90px_-30px_rgba(139,92,246,0.55)] rotate-[-3deg]">
        <Reel item={reel} priority sizes="260px" />
      </div>
    </div>
  );
};

/** One line under the hero that follows the sale: the Live, the open presale, the opening date. */
const PhaseChip: FC<{ phase: SalePhase | null }> = ({ phase }) => {
  const text =
    phase === 'before'
      ? 'Clase gratis por Instagram Live · jueves 17 de diciembre, 8:00 p. m.'
      : phase === 'presale'
        ? `Preventa abierta · ${formatUsd(priceForPhase('presale'))} hasta el miércoles 23, 8:00 p. m.`
        : phase === 'launch'
          ? `El curso abre el martes ${formatDay(COURSE_OPENS_AT, 'es')}`
          : phase === 'open'
            ? `Ya abrió · ${formatUsd(priceForPhase('open'))} hasta el lunes 25 de enero, 8:00 p. m.`
            : null;
  return (
    <div className="min-h-[2.5rem] mb-8">
      {text && (
        <p className="inline-flex items-center gap-2 border border-violet-400/50 bg-violet-500/15 text-stone-200 font-semibold text-sm md:text-base px-4 py-2 rounded-full">
          <span className="w-2 h-2 rounded-full bg-violet-400 shrink-0" aria-hidden />
          {text}
        </p>
      )}
    </div>
  );
};

const NO_SCROLLBAR = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

const SpanishPage: FC<{ phase: SalePhase | null }> = ({ phase }) => (
  <>
    {/* Hero */}
    <section className={`bg-indigo-950 text-stone-200 ${PAD} pt-20 pb-24 md:pt-28 md:pb-32`}>
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center gap-16 lg:gap-12">
        <div className="flex-1 min-w-0">
        <motion.p className="text-violet-400 text-xs font-bold tracking-[0.3em] uppercase mb-6" {...fadeUp(0)}>
          Curso grabado · En español
        </motion.p>
        <motion.h1
          className="text-[clamp(2.75rem,13vw,3.75rem)] sm:text-7xl md:text-8xl lg:text-7xl xl:text-8xl font-black leading-[0.9] tracking-tight mb-8"
          {...fadeUp(0.1)}
        >
          {COURSE_NAME}
        </motion.h1>
        <motion.p className="text-violet-400 text-2xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight mb-8" {...fadeUp(0.15)}>
          {COURSE_SUBTITLE}
        </motion.p>
        <motion.p className="text-slate-300 text-xl md:text-2xl leading-snug max-w-2xl mb-8" {...fadeUp(0.2)}>
          Una marca completa, de la estrategia a la campaña, con un flujo de IA que puedes cobrar.
        </motion.p>
        <PhaseChip phase={phase} />
        <motion.div {...fadeUp(0.3)}>
          <a
            href="#precio"
            className="inline-block bg-violet-500 text-stone-200 font-bold px-8 py-4 rounded-full transition-colors duration-300 hover:bg-violet-400"
          >
            Ver precio y fechas ↓
          </a>
        </motion.div>
        </div>
        <motion.div className="lg:pr-24" {...fadeUp(0.35)}>
          <HeroPhone />
        </motion.div>
      </div>
    </section>

    <Stats
      items={[
        { value: `${HOURS} h`, label: 'de video' },
        { value: '27', label: 'posts en noviembre' },
        { value: `${MODULE_COUNT}`, label: 'módulos' },
        { value: 'Mac', label: 'solamente' },
      ]}
    />

    {/* The proof: her own feed */}
    <section className={`bg-stone-200 ${PAD} py-20 md:py-28`}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-20 items-center">
        <motion.div {...fadeUpView(0)}>
          <Kicker>La prueba</Kicker>
          <H2 first="Ya lo viste," second="aunque no lo sabías" className="mb-6" />
          <p className="text-indigo-950/70 text-lg leading-relaxed max-w-md">
            Todo mi feed desde noviembre lo hice dirigiendo a la IA. Yo dirigí, la IA ejecutó.
          </p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-block mt-6 font-mono text-sm text-violet-500 hover:text-indigo-950"
          >
            @holasoymolly →
          </a>
        </motion.div>
        <motion.div className="grid grid-cols-3 gap-1 md:gap-1.5" {...fadeUpView(0.1)} aria-label="Cuadrícula del feed de @holasoymolly">
          {FEED_GRID.map((piece) => (
            <div key={piece.src} className="relative aspect-[4/5] overflow-hidden rounded-[3px] md:rounded-md bg-white">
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
    </section>

    {/* Course path */}
    <section id="temario" className={`bg-indigo-950 text-stone-200 ${PAD} py-20 md:py-28 scroll-mt-20`}>
      <div className="max-w-6xl mx-auto">
        <motion.div {...fadeUpView(0)}>
          <Kicker dark>El camino</Kicker>
          <H2 dark first="De la estrategia" second="a la campaña" className="mb-4" />
          <p className="text-slate-400 text-lg mb-12 md:mb-16">Primero, los fundamentos y tu estudio con agents.</p>
        </motion.div>
        <ol className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {PATH.map((step, i) => {
            const Icon = ICONS[step.icon];
            return (
              <motion.li
                key={step.title}
                className="border border-stone-200/10 rounded-2xl p-4 md:p-8 flex flex-col gap-3 md:gap-4 hover:border-violet-500/40 transition-colors"
                {...fadeUpView(i * 0.08)}
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-violet-500 flex items-center justify-center">
                    <Icon size={24} className="text-stone-200" aria-hidden />
                  </span>
                  <span className="text-stone-200/15 text-4xl md:text-5xl font-black leading-none">{i + 1}</span>
                </div>
                <h3 className="text-lg md:text-2xl font-black leading-tight">{step.title}</h3>
                <p className="text-slate-400 text-sm md:text-base leading-snug">{step.line}</p>
              </motion.li>
            );
          })}
        </ol>

        <details className="group mt-10">
          <summary className="cursor-pointer list-none inline-flex items-center gap-2 border border-stone-200/20 text-slate-300 font-semibold px-6 py-3 rounded-full transition-colors hover:border-violet-400 hover:text-violet-400 [&::-webkit-details-marker]:hidden">
            Ver el temario completo
            <RiArrowDownSLine size={20} className="transition-transform duration-300 group-open:rotate-180" aria-hidden />
          </summary>
          <p className="font-mono text-xs text-slate-400 mt-6 mb-4">
            Todo se abre junto el 12 de enero
          </p>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {MODULES.map((m) => (
              <li key={m.number} className="bg-stone-200/5 rounded-xl px-5 py-4 flex items-center gap-4">
                <span className="text-violet-400 font-black text-3xl leading-none w-14 shrink-0">{m.number}</span>
                <span className="flex flex-col gap-1 min-w-0">
                  <span className="text-stone-200 font-bold leading-snug">{m.title}</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {m.minutes} min
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>

    {/* What you'll be able to make: Molly's own pieces, by kind, no process. */}
    <section className={`bg-stone-200 ${PAD} py-20 md:py-28 overflow-hidden`}>
      <div className="max-w-6xl mx-auto">
        <motion.div {...fadeUpView(0)}>
          <Kicker>Lo que vas a poder hacer</Kicker>
          <H2 first="Esto lo hice yo." second="Después, lo haces tú." />
        </motion.div>
        <div className="flex flex-col gap-10 md:flex-row md:flex-wrap md:gap-x-8 md:gap-y-12">
          {SHOWCASE.map((group, g) => (
            <motion.div key={group.label} className="flex flex-col gap-3 min-w-0" {...fadeUpView(Math.min(g * 0.05, 0.25))}>
              <p className="text-indigo-950 text-xs font-bold tracking-[0.2em] uppercase">{group.label}</p>
              <div
                className={`flex gap-2 overflow-x-auto snap-x snap-mandatory scroll-px-6 -mx-6 px-6 md:mx-0 md:px-0 md:scroll-px-0 md:overflow-visible ${NO_SCROLLBAR}`}
              >
                {group.items.map((item) => (
                  <div
                    key={item.src}
                    className={`relative snap-start shrink-0 h-[300px] md:h-[210px] lg:h-[240px] overflow-hidden rounded-lg bg-white shadow-[0_10px_30px_-15px_rgba(30,27,75,0.35)] ${
                      isVideo(item.src) ? 'aspect-[9/16]' : 'aspect-[4/5]'
                    }`}
                  >
                    {isVideo(item.src) ? (
                      <Reel item={item} sizes="(min-width: 1024px) 135px, 170px" />
                    ) : (
                      <ProtectedImage
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="(min-width: 1024px) 192px, 240px"
                        className="object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* What's included */}
    <section className={`bg-indigo-950 text-stone-200 ${PAD} py-20 md:py-28`}>
      <div className="max-w-6xl mx-auto">
        <motion.div {...fadeUpView(0)}>
          <Kicker dark>Qué incluye</Kicker>
          <H2 dark first="Los videos, y lo que" second="te llevas a tu estudio" />
        </motion.div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {INCLUDES.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <motion.div
                key={item.title}
                className="border border-stone-200/10 rounded-2xl p-5 md:p-6 flex flex-col gap-3 hover:border-violet-500/40 transition-colors"
                {...fadeUpView(Math.min(i * 0.05, 0.3))}
              >
                <Icon size={30} className="text-violet-400" aria-hidden />
                <h3 className="text-stone-200 font-bold text-base md:text-lg leading-snug">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-snug">{item.line}</p>
              </motion.div>
            );
          })}
        </div>
        {/* How it works: four icons, folded in here to keep the light/dark rhythm. */}
        <div className="mt-14 pt-10 border-t border-stone-200/10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {HOW.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <motion.div key={item.label} className="flex items-center gap-4" {...fadeUpView(i * 0.06)}>
                <span className="w-14 h-14 rounded-full bg-violet-500 flex items-center justify-center shrink-0">
                  <Icon size={26} className="text-stone-200" aria-hidden />
                </span>
                <span className="text-stone-200 font-bold text-base md:text-lg leading-snug">{item.label}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>

    {/* Who it is for */}
    <section className={`bg-stone-200 ${PAD} py-20 md:py-28`}>
      <div className="max-w-6xl mx-auto">
        <motion.div {...fadeUpView(0)}>
          <Kicker>Para quién</Kicker>
          <H2 first="¿Es para ti?" second="Mira la lista" />
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'Sí, si…', items: FOR_YOU, Icon: RiCheckLine, iconClass: 'bg-violet-500 text-stone-200' },
            { title: 'No, si…', items: NOT_FOR_YOU, Icon: RiCloseLine, iconClass: 'bg-indigo-950/10 text-indigo-950' },
          ].map((col, c) => (
            <motion.div key={col.title} className="bg-white rounded-2xl p-6 md:p-8" {...fadeUpView(c * 0.1)}>
              <p className="text-indigo-950 text-2xl font-black mb-6">{col.title}</p>
              <ul className="flex flex-col gap-4">
                {col.items.map((item) => (
                  <li key={item} className="flex items-center gap-4 text-indigo-950/80 text-lg leading-snug">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${col.iconClass}`}>
                      <col.Icon size={18} aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
        <p className="text-indigo-950/60 text-base mt-6">Necesitas el plan Pro de Claude: USD 20 al mes.</p>
      </div>
    </section>


    {/* About */}
    <section className="flex flex-col md:flex-row bg-indigo-950 md:min-h-[460px]">
      <figure className="w-full md:w-1/2 h-72 md:h-auto overflow-hidden shrink-0 relative">
        <ProtectedImage
          src="/img/molly/molly2.webp"
          alt="Molly Yllom"
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          quality={90}
          className="object-cover"
          style={{ objectPosition: 'center 40%' }}
        />
      </figure>
      <div className="w-full md:w-1/2 text-stone-200 flex flex-col justify-center px-6 py-16 md:px-14 lg:px-20">
        <motion.div {...fadeUpView(0)}>
          <Kicker dark>Quién soy</Kicker>
          <h2 className="text-4xl sm:text-5xl font-black leading-tight mb-6">
            Soy Molly<span className="text-violet-400">.</span>
          </h2>
          <p className="text-slate-300 text-lg leading-relaxed max-w-md">
            Más de 17 años en diseño y dirección de arte, desde Santo Domingo. Este es el método que uso con mis clientes.
          </p>
        </motion.div>
      </div>
    </section>

    {/* Price */}
    <section id="precio" className={`bg-stone-200 ${PAD} py-20 md:py-28 scroll-mt-20`}>
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center" {...fadeUpView(0)}>
          <Kicker>Precio</Kicker>
          <H2 first="Lo que cuesta," second="y hasta cuándo" />
        </motion.div>
        <motion.div {...fadeUpView(0.1)}>
          <PriceCard copy={PRICE_ES} phase={phase} lang="es" />
        </motion.div>
      </div>
    </section>

    {/* Mentorship upsell */}
    <section className={`bg-indigo-950 text-stone-200 ${PAD} py-12`}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <p className="text-lg text-slate-300">
          <span className="text-stone-200 font-bold">¿Quieres que revise tu proyecto?</span> Mentoría 1 a 1: USD{' '}
          {MENTORSHIP_STUDENT_PRICE_USD} para alumnos (en vez de {MENTORSHIP_PRICE_USD}).
        </p>
        <TransitionLink
          href="/contacto"
          className="self-start md:self-auto shrink-0 border border-stone-200/20 text-slate-300 font-semibold px-6 py-3 rounded-full transition-colors duration-300 hover:border-violet-400 hover:text-violet-400 whitespace-nowrap"
        >
          Ver la mentoría →
        </TransitionLink>
      </div>
    </section>

    {/* FAQ */}
    <section className={`bg-stone-200 ${PAD} py-20 md:py-28`}>
      <div className="max-w-4xl mx-auto">
        <motion.div {...fadeUpView(0)}>
          <Kicker>Preguntas</Kicker>
          <H2 first="Lo que me" second="suelen preguntar" />
        </motion.div>
        <div className="flex flex-col gap-3">
          {FAQ_ES.map((item) => (
            <details key={item.q} className="group bg-white rounded-2xl px-6 py-5 md:px-8">
              <summary className="cursor-pointer list-none flex items-start justify-between gap-6 text-indigo-950 font-bold text-lg leading-snug [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-violet-500 text-2xl leading-none transition-transform duration-300 group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="text-indigo-950/70 text-base leading-relaxed mt-3">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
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
  bullets: [`About ${HOURS} hours of video, in ${MODULE_COUNT} modules`, 'Templates, skills and a sample brand', 'Student community on Telegram', 'Email support'],
  window: (phase, lang) => {
    if (phase === 'before') return `From December 17 until ${formatDeadline(PRESALE_ENDS_AT, lang)}; then ${formatUsd(PRICE_LAUNCH_USD)}.`;
    if (phase === 'presale') return `Until ${formatDeadline(PRESALE_ENDS_AT, lang)}; then ${formatUsd(PRICE_LAUNCH_USD)}.`;
    if (phase === 'launch' || phase === 'open') return `Until ${formatDeadline(REGULAR_PRICE_AT, lang)}; then ${formatUsd(PRICE_REGULAR_USD)}.`;
    return null;
  },
  beforeTitle: 'Presale opens on Thursday, December 17, in the Live.',
  beforeNote: 'Free class on Instagram Live, 8:00 PM Santo Domingo time (in Spanish). The presale opens at the end.',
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

const EnglishPage: FC<{ phase: SalePhase | null }> = ({ phase }) => {
  const router = useRouter();
  // Pinned to Spanish on purpose: TransitionLink would keep the reader under /en.
  const goToSpanish = () => startTransition(() => router.push('/talleres/diseno-con-ia'));

  return (
    <>
      <section className={`bg-indigo-950 text-stone-200 ${PAD} pt-20 pb-24 md:pt-28 md:pb-32`}>
        <div className="max-w-6xl mx-auto">
          <motion.p className="text-violet-400 text-xs font-bold tracking-[0.3em] uppercase mb-6" {...fadeUp(0)}>
            {EN.label}
          </motion.p>
          <motion.h1
            className="text-[clamp(2.75rem,13vw,3.75rem)] sm:text-7xl md:text-8xl font-black leading-[0.9] tracking-tight mb-8"
            {...fadeUp(0.1)}
          >
            {COURSE_NAME}
          </motion.h1>
          <motion.p className="text-violet-400 text-2xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight mb-8" {...fadeUp(0.15)}>
            {COURSE_SUBTITLE_EN}
          </motion.p>
          <motion.p className="text-slate-300 text-xl md:text-2xl leading-snug max-w-2xl mb-4" {...fadeUp(0.2)}>
            {EN.line}
          </motion.p>
          <motion.p className="text-stone-200 font-semibold max-w-2xl mb-10" {...fadeUp(0.25)}>
            {EN.spanishNote}
          </motion.p>
          <motion.div {...fadeUp(0.3)}>
            <button
              type="button"
              onClick={goToSpanish}
              className="border border-stone-200/20 text-slate-300 font-semibold px-8 py-4 rounded-full transition-colors duration-300 hover:border-violet-400 hover:text-violet-400 cursor-pointer"
            >
              {EN.readSpanish}
            </button>
          </motion.div>
        </div>
      </section>

      <Stats
        items={[
          { value: `${HOURS} h`, label: 'of video' },
          { value: '27', label: 'posts in November' },
          { value: `${MODULE_COUNT}`, label: 'modules' },
          { value: 'Mac', label: 'only' },
        ]}
      />

      <section id="precio" className={`bg-stone-200 ${PAD} py-20 md:py-28`}>
        <div className="max-w-6xl mx-auto">
          <motion.div className="text-center" {...fadeUpView(0)}>
            <Kicker>Price</Kicker>
            <H2 first="What it costs," second="and until when" />
          </motion.div>
          <motion.div {...fadeUpView(0.1)}>
            <PriceCard copy={PRICE_EN} phase={phase} lang="en" />
          </motion.div>
        </div>
      </section>
    </>
  );
};

export const CoursePage: FC = () => {
  const { lang } = useLanguage();
  const phase = useSalePhase();

  return (
    <div>
      <Header />
      {lang === 'es' ? <SpanishPage phase={phase} /> : <EnglishPage phase={phase} />}
      <Footer />
    </div>
  );
};
