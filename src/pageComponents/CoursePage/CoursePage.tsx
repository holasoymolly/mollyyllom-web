'use client';

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProtectedImage } from "@/components/ProtectedImage";
import { TransitionLink } from "@/components/TransitionLink";
import { FC, ReactNode, startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import type { Language } from "@/i18n/translations";
import { trackCoursePurchaseClicked } from "@/lib/analytics";
import {
  COURSE_NAME,
  COURSE_SUBTITLE,
  COURSE_SUBTITLE_EN,
  LAUNCH_PRICE_ENDS_AT,
  LIST_COUPON_ENDS_AT,
  LIST_COUPON_PRICE_USD,
  MENTORSHIP_PRICE_USD,
  MENTORSHIP_STUDENT_PRICE_USD,
  PAYHIP_COURSE_URL,
  PRICE_LAUNCH_USD,
  PRICE_REGULAR_USD,
  SalePhase,
  approxDop,
  formatDeadline,
  priceForPhase,
  salePhaseAt,
} from "./pricing";
import { EN, FAQ_ES, INCLUDES, MODULES, TOTAL_MINUTES } from "./copy";

const COURSE_SLUG = 'diseno-con-ia';
const INSTAGRAM_URL = 'https://www.instagram.com/holasoymolly';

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

const PHASES: SalePhase[] = ['before', 'list', 'launch', 'regular'];

/**
 * The sale phase, computed in the visitor's browser so the static page flips
 * price at the exact minute without a redeploy. Null until mounted, so the
 * server render never bakes in a price. Outside production, `?fase=` forces a
 * phase (before | list | launch | regular) to preview each state.
 */
const useSalePhase = (): SalePhase | null => {
  const [phase, setPhase] = useState<SalePhase | null>(null);
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get('fase') as SalePhase | null;
    if (process.env.NODE_ENV !== 'production' && forced && PHASES.includes(forced)) {
      setPhase(forced);
      return;
    }
    const tick = () => setPhase(salePhaseAt(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return phase;
};

const formatUsd = (n: number) => `USD ${n}`;
const formatDop = (n: number) => `RD$ ${n.toLocaleString('en-US')}`;

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const Kicker: FC<{ children: ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <p className={`${dark ? 'text-violet-400' : 'text-violet-500'} text-xs font-bold tracking-[0.3em] uppercase mb-4`}>
    {children}
  </p>
);

const H2: FC<{ first: string; second: string; dark?: boolean }> = ({ first, second, dark }) => (
  <h2 className={`text-4xl sm:text-5xl font-black leading-tight mb-12 md:mb-16 ${dark ? 'text-stone-200' : 'text-indigo-950'}`}>
    {first}
    <br />
    <span className={dark ? 'text-violet-400' : 'text-violet-500'}>{second}</span>
  </h2>
);

type PriceCopy = {
  tiers: { price: number; label: string; when: string }[];
  now: string;
  timezoneNote: string;
  beforeTitle: string;
  beforeBody: ReactNode;
  buy: (price: number) => string;
  soon: string;
  endsAt: (deadline: string) => string;
  /** Shown only while the waitlist coupon is valid (phase 'list'). */
  listCoupon: (deadline: string) => string;
  regularNote: string;
  approx?: (price: number) => string;
  guarantee: string;
};

const PriceBlock: FC<{ copy: PriceCopy; phase: SalePhase | null; lang: Language }> = ({ copy, phase, lang }) => {
  const ready = PAYHIP_COURSE_URL !== '';
  const activeIndex = phase === 'list' || phase === 'launch' ? 0 : phase === 'regular' ? 1 : -1;
  const price = phase ? priceForPhase(phase) : null;
  const deadline = phase === 'list' || phase === 'launch' ? LAUNCH_PRICE_ENDS_AT : null;

  return (
    <div className="flex flex-col gap-10">
      <ol className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
        {copy.tiers.map((tier, i) => {
          const active = i === activeIndex;
          const past = activeIndex > i;
          return (
            <li
              key={tier.price}
              className={`rounded-2xl p-6 md:p-8 flex flex-col gap-2 border transition-colors ${
                active
                  ? 'bg-indigo-950 text-stone-200 border-indigo-950'
                  : 'bg-white text-indigo-950 border-stone-200'
              } ${past ? 'opacity-50' : ''}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className={`text-xs font-bold tracking-[0.2em] uppercase ${active ? 'text-violet-400' : 'text-violet-500'}`}>
                  {tier.label}
                </span>
                {active && (
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase bg-violet-500 text-stone-200 px-3 py-1 rounded-full">
                    {copy.now}
                  </span>
                )}
              </div>
              <span className={`text-4xl md:text-5xl font-black tracking-tight ${past ? 'line-through' : ''}`}>
                {formatUsd(tier.price)}
              </span>
              <span className={`text-sm leading-snug ${active ? 'text-slate-300' : 'text-indigo-950/60'}`}>{tier.when}</span>
              {copy.approx && (
                <span className={`font-mono text-xs ${active ? 'text-slate-400' : 'text-indigo-950/40'}`}>
                  {copy.approx(tier.price)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="font-mono text-xs text-indigo-950/50 -mt-6">{copy.timezoneNote}</p>

      {/* Reserve the height so the page doesn't jump when the phase resolves on mount. */}
      <div className="min-h-[9rem] flex flex-col gap-4">
        {phase === 'before' && (
          <div className="flex flex-col gap-3">
            <p className="text-indigo-950 text-3xl md:text-4xl font-black tracking-tight">{copy.beforeTitle}</p>
            <p className="text-indigo-950/70 text-lg leading-relaxed max-w-2xl">{copy.beforeBody}</p>
          </div>
        )}
        {phase && phase !== 'before' && price !== null && (
          <>
            {ready ? (
              <a
                href={PAYHIP_COURSE_URL}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackCoursePurchaseClicked(COURSE_SLUG, price, lang)}
                className="self-start bg-violet-500 text-stone-200 font-bold px-8 py-4 rounded-full transition-colors duration-300 hover:bg-violet-400"
              >
                {copy.buy(price)}
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="self-start bg-violet-500 text-stone-200 font-bold px-8 py-4 rounded-full opacity-60 cursor-not-allowed"
              >
                {copy.soon}
              </button>
            )}
            <p className="text-indigo-950/70 text-base leading-relaxed">
              {deadline ? copy.endsAt(formatDeadline(deadline, lang)) : copy.regularNote}
            </p>
            {phase === 'list' && (
              <p className="text-indigo-950 text-base font-semibold leading-relaxed bg-white rounded-2xl border border-violet-500/40 px-5 py-4 max-w-2xl">
                {copy.listCoupon(formatDeadline(LIST_COUPON_ENDS_AT, lang))}
              </p>
            )}
          </>
        )}
        <p className="text-indigo-950/70 text-base leading-relaxed border-l-2 border-violet-500 pl-4 max-w-2xl">
          {copy.guarantee}
        </p>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Spanish: the full sales page                                        */
/* ------------------------------------------------------------------ */

const PRICE_ES: PriceCopy = {
  tiers: [
    {
      price: PRICE_LAUNCH_USD,
      label: 'Lanzamiento',
      when: `Desde que abre la venta el 27 de enero hasta el ${formatDeadline(LAUNCH_PRICE_ENDS_AT, 'es')}`,
    },
    {
      price: PRICE_REGULAR_USD,
      label: 'Precio regular',
      when: 'Desde el 2 de febrero.',
    },
  ],
  now: 'Ahora',
  timezoneNote: 'Horas de Santo Domingo y Puerto Rico. Cobro en dólares; los pesos son aproximados.',
  beforeTitle: 'La venta abre el 27 de enero.',
  beforeBody: (
    <>
      Abre al terminar la clase gratis en vivo. Si estás en la{' '}
      <TransitionLink href="/talleres" className="underline decoration-violet-500 underline-offset-4 hover:text-violet-500">
        lista de espera
      </TransitionLink>
      , te aviso primero y te llega por correo un código para pagarlo a USD {LIST_COUPON_PRICE_USD} durante las primeras 48 horas.
    </>
  ),
  buy: (price) => `Comprar el taller · ${formatUsd(price)} →`,
  soon: 'Muy pronto',
  endsAt: (deadline) => `Este precio termina el ${deadline}, hora de Santo Domingo.`,
  listCoupon: (deadline) =>
    `¿Estás en la lista de espera? Te llegó por correo un código para pagarlo a USD ${LIST_COUPON_PRICE_USD} hasta el ${deadline} (hora de Santo Domingo).`,
  regularNote: 'Entras con acceso a todos los módulos que ya estén abiertos.',
  approx: (price) => `unos ${formatDop(approxDop(price))} (aproximado)`,
  guarantee:
    'Garantía de 14 días. Si en los primeros 14 días ves que no es para ti, me escribes a hola@mollyyllom.com y te devuelvo el dinero.',
};

const SpanishPage: FC<{ phase: SalePhase | null }> = ({ phase }) => {
  const hours = Math.round(TOTAL_MINUTES / 60);

  return (
    <>
      {/* Hero */}
      <section className="bg-indigo-950 text-stone-200 px-6 md:px-16 lg:px-24 pt-20 pb-24">
        <div className="max-w-6xl mx-auto">
          <motion.p className="text-violet-400 text-xs font-bold tracking-[0.3em] uppercase mb-6" {...fadeUp(0)}>
            Taller pregrabado · Solo Mac
          </motion.p>
          <motion.h1
            className="text-[clamp(2.75rem,13vw,3.75rem)] sm:text-7xl md:text-8xl font-black leading-[0.9] tracking-tight mb-10"
            {...fadeUp(0.1)}
          >
            {COURSE_NAME}
            <br />
            <span className="text-violet-400">{COURSE_SUBTITLE}</span>
          </motion.h1>
          <motion.p className="text-stone-200 text-2xl md:text-3xl font-semibold leading-snug max-w-3xl mb-8" {...fadeUp(0.2)}>
            Entregas una marca completa, de la estrategia a la campaña, con un flujo de IA que puedes cobrar.
          </motion.p>
          <motion.p className="text-slate-300 text-lg leading-relaxed max-w-2xl mb-10" {...fadeUp(0.25)}>
            Todo lo que viste en mi feed desde noviembre lo hice dirigiendo a la IA. Sí, hasta los carruseles con fotos
            mías, los que parecían más &ldquo;orgánicos&rdquo;. Yo dirigí y la IA ejecutó, y en este taller te enseño
            cómo, pieza por pieza.
          </motion.p>
          <motion.div className="flex flex-wrap gap-2 mb-10" {...fadeUp(0.3)}>
            {[`Unas ${hours} horas de video`, 'Claude y Claude Code', 'En español', 'Garantía de 14 días'].map((pill) => (
              <span key={pill} className="text-xs px-3 py-1 rounded-full border border-stone-200/20 text-slate-300">
                {pill}
              </span>
            ))}
          </motion.div>
          <motion.div className="flex flex-col sm:flex-row gap-3" {...fadeUp(0.35)}>
            <a
              href="#precio"
              className="text-center bg-violet-500 text-stone-200 font-bold px-8 py-4 rounded-full transition-colors duration-300 hover:bg-violet-400"
            >
              Ver precio y fechas ↓
            </a>
            <a
              href="#temario"
              className="text-center border border-stone-200/20 text-slate-300 font-semibold px-8 py-4 rounded-full transition-colors duration-300 hover:border-violet-400 hover:text-violet-400"
            >
              Ver el temario
            </a>
          </motion.div>
        </div>
      </section>

      {/* The proof: her own feed */}
      <section className="bg-stone-200 px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker>La prueba</Kicker>
            <H2 first="Ya lo viste," second="aunque no lo sabías" />
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
            <motion.div className="flex flex-col gap-5 text-indigo-950/70 text-lg leading-relaxed" {...fadeUpView(0.1)}>
              <p>
                Del 1 de noviembre al 11 de enero, cada pieza de{' '}
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-indigo-950 font-semibold underline decoration-violet-500 underline-offset-4 hover:text-violet-500"
                >
                  @holasoymolly
                </a>{' '}
                salió de este flujo. Los carruseles de marca, las imágenes, los reels y también los de fotos mías: para
                esos le di a la IA una carpeta con 147 fotos y unas ideas, ella escogió, recortó y ordenó, y yo
                reencuadré cada recorte en Photoshop.
              </p>
              <p>
                La idea, el criterio y la última palabra fueron míos. La IA investigó, propuso y produjo. En el módulo 0
                te enseño qué hizo cada quien en cada pieza, con lo que pedí y lo que boté.
              </p>
            </motion.div>
            {/* Placeholder until the reveal: real feed screenshots go here after 12 Jan 2027. */}
            <motion.div
              className="rounded-2xl border-2 border-dashed border-indigo-950/20 bg-white/50 min-h-[16rem] md:min-h-[20rem] flex items-center justify-center p-8 text-center"
              {...fadeUpView(0.2)}
            >
              <p className="font-mono text-sm text-indigo-950/50">[capturas del feed: se añaden después del 12 ene]</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Who it is for */}
      <section className="bg-indigo-950 text-stone-200 px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker dark>Para quién</Kicker>
            <H2 dark first="Antes de comprar," second="mira si es para ti" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div className="border border-stone-200/10 rounded-2xl p-6 md:p-8 hover:border-violet-500/40 transition-colors" {...fadeUpView(0.1)}>
              <p className="text-violet-400 text-xs font-bold tracking-[0.2em] uppercase mb-6">Es para ti si</p>
              <ul className="flex flex-col gap-4 text-slate-300 text-lg leading-relaxed">
                <li>Diseñas o diriges arte, y ya le has pedido una que otra cosa a la IA, pero sin un método.</li>
                <li>Quieres llevar una marca de principio a fin: estrategia, logo, sistema, web y campaña.</li>
                <li>Usas Claude (o estás dispuestx a usarlo) y trabajas en una Mac.</li>
                <li>Te preocupa que, ahora que produces más rápido, te toque cobrar menos.</li>
              </ul>
            </motion.div>
            <motion.div className="border border-stone-200/10 rounded-2xl p-6 md:p-8 hover:border-violet-500/40 transition-colors" {...fadeUpView(0.2)}>
              <p className="text-violet-400 text-xs font-bold tracking-[0.2em] uppercase mb-6">No es para ti si</p>
              <ul className="flex flex-col gap-4 text-slate-300 text-lg leading-relaxed">
                <li>
                  Quieres que la IA te haga el logo. Aquí el logo lo haces tú, a mano o en vectores dirigiéndola; nunca
                  lo genera un modelo de imagen.
                </li>
                <li>Trabajas en Windows. El taller es solo para Mac.</li>
                <li>
                  Prefieres ChatGPT u otra herramienta. Se puede adaptar, pero eso queda bajo tu responsabilidad, y las
                  dudas que respondo son sobre Claude.
                </li>
                <li>Buscas clases en vivo. Todo es pregrabado.</li>
              </ul>
            </motion.div>
          </div>
          <motion.p className="text-slate-400 text-base leading-relaxed max-w-3xl mt-8" {...fadeUpView(0.3)}>
            Lo que necesitas: una Mac y el plan Pro de Claude como mínimo (USD 20 al mes). Algunas herramientas de
            imagen y de web cobran aparte; en cada módulo te digo qué cuesta y qué opción gratis hay.
          </motion.p>
        </div>
      </section>

      {/* Syllabus */}
      <section id="temario" className="bg-stone-200 px-6 md:px-16 lg:px-24 py-20 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker>El temario</Kicker>
            <H2 first="Lo que vas a hacer," second="módulo por módulo" />
            <p className="text-indigo-950/70 text-lg leading-relaxed max-w-3xl -mt-6 mb-12">
              Unas {hours} horas en lecciones cortas, siguiendo de principio a fin una marca de ejemplo: La Mecedora, una panadería inventada de Villa Consuelo. Los módulos 0 a 3 se
              abren el 27 de enero; después sale uno por semana, hasta el último el 3 de marzo.
            </p>
          </motion.div>
          <ol className="flex flex-col gap-3">
            {MODULES.map((m, i) => (
              <motion.li
                key={m.number}
                className="bg-white rounded-2xl border border-stone-200 p-5 md:p-6 grid grid-cols-[3.5rem_1fr] md:grid-cols-[4.5rem_1fr_auto] gap-x-4 gap-y-2 items-start"
                {...fadeUpView(Math.min(i * 0.04, 0.3))}
              >
                <span className={`text-violet-500 font-black leading-none ${m.number.length > 3 ? 'text-base md:text-lg pt-1.5' : 'text-2xl md:text-3xl pt-1'}`}>{m.number}</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-indigo-950 font-bold text-lg md:text-xl leading-snug">{m.title}</h3>
                  <p className="text-indigo-950/60 text-base leading-relaxed">{m.outcome}</p>
                </div>
                <div className="col-start-2 md:col-start-3 flex md:flex-col md:items-end gap-2 font-mono text-xs text-indigo-950/50 whitespace-nowrap">
                  <span>{m.minutes} min</span>
                  <span className="text-violet-500">· se abre el {m.opens}</span>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* What's included */}
      <section className="bg-indigo-950 text-stone-200 px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker dark>Qué incluye</Kicker>
            <H2 dark first="Los videos, y lo que" second="te llevas a tu estudio" />
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {INCLUDES.map((item, i) => (
              <motion.div
                key={item.title}
                className="border border-stone-200/10 rounded-2xl p-6 hover:border-violet-500/40 transition-colors flex flex-col gap-3"
                {...fadeUpView(Math.min(i * 0.05, 0.3))}
              >
                <h3 className="text-stone-200 font-bold text-lg leading-snug">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Format */}
      <section className="bg-stone-200 px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker>Cómo funciona</Kicker>
            <H2 first="Lo ves a tu ritmo," second="y no te quedas solx" />
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: `Unas ${hours} horas pregrabadas`,
                body: 'Lecciones cortas, con la pantalla y mi cara en una esquina. Cuando toca practicar, pausas el video y lo haces tú.',
              },
              {
                title: 'Lo ves cuantas veces quieras',
                body: 'Entras a Payhip con tu correo. Los módulos 0 a 3 están desde el 27 de enero y el resto aparece cada semana.',
              },
              {
                title: 'Dudas por correo',
                body: 'Preguntas, dudas y errores me los escribes a hola@mollyyllom.com. No hay sesiones en vivo.',
              },
              {
                title: 'Comunidad de WhatsApp',
                body: 'Un grupo para alumnos, para compartir lo que vas haciendo y ver lo que hacen los demás.',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className="bg-white rounded-2xl border border-stone-200 p-6 md:p-8 flex flex-col gap-2"
                {...fadeUpView(i * 0.06)}
              >
                <h3 className="text-indigo-950 font-bold text-xl">{item.title}</h3>
                <p className="text-indigo-950/70 text-base leading-relaxed">{item.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="flex flex-col md:flex-row bg-indigo-950 md:min-h-[560px]">
        <figure className="w-full md:w-1/2 h-80 md:h-auto overflow-hidden shrink-0 relative">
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
            <h2 className="text-4xl sm:text-5xl font-black leading-tight mb-8">
              Soy Molly,
              <br />
              <span className="text-violet-400">y este es mi método</span>
            </h2>
          </motion.div>
          <motion.div className="flex flex-col gap-5 text-slate-300 text-lg leading-relaxed" {...fadeUpView(0.1)}>
            <p>
              Tengo más de 17 años en diseño gráfico y dirección de arte. Desde 2016 trabajo de forma remota, desde
              Santo Domingo, con empresas de Estados Unidos.
            </p>
            <p>
              Llevo unos cuatro años experimentando con IA, y lo que hago con ella es dirigir. Este taller es el método
              de marca que uso con mis clientes, con la IA metida en cada paso. La web donde estás leyendo esto es el
              caso del módulo 6.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Price */}
      <section id="precio" className="bg-stone-200 px-6 md:px-16 lg:px-24 py-20 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker>Precio</Kicker>
            <H2 first="Lo que cuesta," second="y hasta cuándo" />
          </motion.div>
          <motion.div {...fadeUpView(0.1)}>
            <PriceBlock copy={PRICE_ES} phase={phase} lang="es" />
          </motion.div>
        </div>
      </section>

      {/* Mentorship upsell */}
      <section className="bg-indigo-950 text-stone-200 px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_auto] gap-10 items-end">
          <motion.div {...fadeUpView(0)}>
            <Kicker dark>Si quieres más</Kicker>
            <h2 className="text-4xl sm:text-5xl font-black leading-tight mb-6">
              Una hora conmigo,
              <br />
              <span className="text-violet-400">sobre tu proyecto</span>
            </h2>
            <p className="text-slate-300 text-lg leading-relaxed max-w-2xl">
              La mentoría 1 a 1 es una hora para revisar de cerca tu proyecto o tu flujo. Cuesta USD{' '}
              {MENTORSHIP_PRICE_USD}; si compraste el taller, USD {MENTORSHIP_STUDENT_PRICE_USD} con el código que te
              llega con el curso. Hay pocos cupos al mes.
            </p>
          </motion.div>
          <motion.div {...fadeUpView(0.1)}>
            <TransitionLink
              href="/contacto"
              className="inline-block border border-stone-200/20 text-slate-300 font-semibold px-8 py-4 rounded-full transition-colors duration-300 hover:border-violet-400 hover:text-violet-400 whitespace-nowrap"
            >
              Ver la mentoría →
            </TransitionLink>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-stone-200 px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-4xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker>Preguntas</Kicker>
            <H2 first="Lo que me" second="suelen preguntar" />
          </motion.div>
          <div className="flex flex-col gap-3">
            {FAQ_ES.map((item) => (
              <details
                key={item.q}
                className="group bg-white rounded-2xl border border-stone-200 px-6 py-5 md:px-8 open:pb-6"
              >
                <summary className="cursor-pointer list-none flex items-start justify-between gap-6 text-indigo-950 font-bold text-lg leading-snug [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="text-violet-500 text-2xl leading-none transition-transform duration-300 group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="text-indigo-950/70 text-base leading-relaxed mt-4">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* English: short version, the workshop itself is in Spanish           */
/* ------------------------------------------------------------------ */

const PRICE_EN: PriceCopy = {
  tiers: [
    {
      price: PRICE_LAUNCH_USD,
      label: 'Launch',
      when: `From when sales open on January 27 until ${formatDeadline(LAUNCH_PRICE_ENDS_AT, 'en')}.`,
    },
    {
      price: PRICE_REGULAR_USD,
      label: 'Regular price',
      when: 'From February 2.',
    },
  ],
  now: 'Now',
  timezoneNote: 'Santo Domingo and Puerto Rico time (AST, UTC-4).',
  beforeTitle: 'Sales open on January 27.',
  beforeBody: (
    <>
      Right after the free live class. If you&apos;re on the{' '}
      <TransitionLink href="/talleres" className="underline decoration-violet-500 underline-offset-4 hover:text-violet-500">
        waitlist
      </TransitionLink>
      , you hear first and get a code by email to pay USD {LIST_COUPON_PRICE_USD} during the first 48 hours.
    </>
  ),
  buy: (price) => `Buy the workshop · ${formatUsd(price)} →`,
  soon: 'Coming soon',
  endsAt: (deadline) => `This price ends ${deadline}, Santo Domingo time.`,
  listCoupon: (deadline) =>
    `On the waitlist? You got a code by email to pay USD ${LIST_COUPON_PRICE_USD} until ${deadline} (Santo Domingo time).`,
  regularNote: 'You get every module that is already open.',
  guarantee: "14-day refund. If it's not for you, email me at hola@mollyyllom.com within 14 days and I'll give you your money back.",
};

const EnglishPage: FC<{ phase: SalePhase | null }> = ({ phase }) => {
  const router = useRouter();
  // Pinned to Spanish on purpose: TransitionLink would keep the reader under /en.
  const goToSpanish = () => startTransition(() => router.push('/talleres/diseno-con-ia'));

  return (
    <>
      <section className="bg-indigo-950 text-stone-200 px-6 md:px-16 lg:px-24 pt-20 pb-24">
        <div className="max-w-6xl mx-auto">
          <motion.p className="text-violet-400 text-xs font-bold tracking-[0.3em] uppercase mb-6" {...fadeUp(0)}>
            {EN.label}
          </motion.p>
          <motion.h1
            className="text-[clamp(2.75rem,13vw,3.75rem)] sm:text-7xl md:text-8xl font-black leading-[0.9] tracking-tight mb-10"
            {...fadeUp(0.1)}
          >
            {COURSE_NAME}
            <br />
            <span className="text-violet-400">{COURSE_SUBTITLE_EN}</span>
          </motion.h1>
          <motion.p className="text-slate-300 text-lg leading-relaxed max-w-2xl mb-6" {...fadeUp(0.2)}>
            {EN.intro}
          </motion.p>
          <motion.p className="text-stone-200 text-lg font-semibold leading-relaxed max-w-2xl mb-10" {...fadeUp(0.25)}>
            {EN.spanishNote}
          </motion.p>
          <motion.div className="flex flex-wrap gap-2 mb-10" {...fadeUp(0.3)}>
            {EN.facts.map((fact) => (
              <span key={fact} className="text-xs px-3 py-1 rounded-full border border-stone-200/20 text-slate-300">
                {fact}
              </span>
            ))}
          </motion.div>
          <motion.div {...fadeUp(0.35)}>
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

      <section id="precio" className="bg-stone-200 px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUpView(0)}>
            <Kicker>{EN.priceLabel}</Kicker>
            <H2 first="What it costs," second="and until when" />
          </motion.div>
          <motion.div {...fadeUpView(0.1)}>
            <PriceBlock copy={PRICE_EN} phase={phase} lang="en" />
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
