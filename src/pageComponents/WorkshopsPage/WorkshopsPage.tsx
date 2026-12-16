'use client';

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProtectedImage } from "@/components/ProtectedImage";
import { TransitionLink } from "@/components/TransitionLink";
import { FC, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import type { Language } from "@/i18n/translations";
import { trackWaitlistSignupSubmitted } from "@/lib/analytics";
import { KIT_GENERAL_WAITLIST_FORM_ID, kitFormAction } from "@/lib/kit";
import {
  COURSE_NAME,
  CourseWordmark,
  COURSE_SUBTITLE,
  COURSE_SUBTITLE_EN,
  COURSE_OPENS_AT,
  formatDay,
  phaseDeadline,
  PRICE_REGULAR_USD,
  SalePhase,
  formatDeadline,
  priceForPhase,
  useSalePhase,
} from "@/pageComponents/CoursePage";
import {
  GENERAL_COURSE_NAME,
  GENERAL_COURSE_PRICE_USD,
  GENERAL_COURSE_RELEASE_EN,
  GENERAL_COURSE_RELEASE_ES,
} from "./general";

/**
 * /talleres from the 15 Dec 2026 reveal: the design course and the general workshop side by side.
 * Replaced the design course's waitlist (which could not mention AI).
 * Copy is written by hand in each language, as on PrivacyPage.
 */

const ease = [0.25, 0.1, 0.25, 1] as const;
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

const PAD = 'px-6 md:px-16 lg:px-24';
const FEED = '/img/talleres/feed';
const DESIGN_COVERS = [
  { src: `${FEED}/aA-1.webp`, alt: 'Carrusel editorial del feed' },
  { src: `${FEED}/p00-1.webp`, alt: 'MOLLIKEA, kit de marca con personaje' },
  { src: `${FEED}/prx-1.webp`, alt: 'Mollycilina, empaque en 3D' },
];

const COPY = {
  es: {
    label: 'Talleres de IA · con Molly Yllom',
    labelRight: 'Grabados · en español',
    title: 'Aprende a dirigir',
    titleAccent: 'la IA.',
    line: 'Cursos grabados, en español, con lo que uso en mi trabajo.',
    joined: 'Listo, estás en la lista. Revisa tu correo y confirma tu suscripción 💜',
    confirmed: 'Confirmado. Cuando salga, te escribo primero a ti 💜',
    design: {
      kicker: 'Para quien diseña',
      subtitle: COURSE_SUBTITLE,
      line: 'Una marca completa, de la estrategia a la campaña, con un flujo de IA que puedes cobrar.',
      price: (phase: SalePhase | null) => {
        if (phase === 'regular') return `USD ${PRICE_REGULAR_USD}`;
        if (phase === 'presale') {
          const until = formatDeadline(phaseDeadline(phase), 'es').split(' a las ')[0];
          return `Preventa · USD ${priceForPhase(phase)} hasta el ${until}`;
        }
        if (phase === 'launch') return `USD ${priceForPhase(phase)} · abre el ${formatDay(COURSE_OPENS_AT, 'es')}`;
        if (phase === 'open') return `Ya abrió · USD ${priceForPhase(phase)} hasta el ${formatDay(phaseDeadline(phase), 'es')}`;
        return `Preventa desde el 17 de diciembre · USD ${priceForPhase('before')}`;
      },
      button: 'Ver el curso →',
    },
    general: {
      kicker: 'Para quien no diseña',
      tile: '¿Y si no diseñas?',
      line: 'Usar la IA todos los días, con criterio y sin miedo.',
      price: `Sale en ${GENERAL_COURSE_RELEASE_ES} · USD ${GENERAL_COURSE_PRICE_USD} de lanzamiento`,
      emailLabel: 'Tu correo',
      emailPlaceholder: 'tu@correo.com',
      button: 'Avísame →',
      soon: 'Muy pronto',
      fineprint: 'Un correo cuando salga. Te sales cuando quieras.',
    },
  },
  en: {
    label: 'AI workshops · with Molly Yllom',
    labelRight: 'Recorded · in Spanish',
    title: 'Learn to direct',
    titleAccent: 'AI.',
    line: 'Recorded courses, in Spanish, with what I use in my own work.',
    joined: "Done, you're on the list. Check your inbox and confirm your subscription 💜",
    confirmed: "Confirmed. When it's out, you'll hear it from me first 💜",
    design: {
      kicker: 'For designers',
      subtitle: COURSE_SUBTITLE_EN,
      line: 'A full brand, from strategy to campaign, with an AI workflow you can charge for.',
      price: (phase: SalePhase | null) => {
        if (phase === 'regular') return `USD ${PRICE_REGULAR_USD}`;
        if (phase === 'presale') {
          const until = formatDeadline(phaseDeadline(phase), 'en').split(' at ')[0];
          return `Presale · USD ${priceForPhase(phase)} until ${until}`;
        }
        if (phase === 'launch') return `USD ${priceForPhase(phase)} · opens ${formatDay(COURSE_OPENS_AT, 'en')}`;
        if (phase === 'open') return `Now open · USD ${priceForPhase(phase)} until ${formatDay(phaseDeadline(phase), 'en')}`;
        return `Presale from December 17 · USD ${priceForPhase('before')}`;
      },
      button: 'See the course →',
    },
    general: {
      kicker: "For people who don't design",
      tile: "Don't design?",
      line: 'Use AI every day, with good judgement and without fear.',
      price: `Out in ${GENERAL_COURSE_RELEASE_EN} · USD ${GENERAL_COURSE_PRICE_USD} at launch`,
      emailLabel: 'Your email',
      emailPlaceholder: 'you@email.com',
      button: 'Let me know →',
      soon: 'Coming soon',
      fineprint: "One email when it's out. Leave whenever you want.",
    },
  },
} as const;

const GeneralForm: FC<{ lang: Language }> = ({ lang }) => {
  const g = COPY[lang].general;
  const ready = KIT_GENERAL_WAITLIST_FORM_ID !== '';
  return (
    <form
      action={ready ? kitFormAction(KIT_GENERAL_WAITLIST_FORM_ID) : undefined}
      method="post"
      onSubmit={(e) => {
        if (!ready) {
          e.preventDefault();
          return;
        }
        trackWaitlistSignupSubmitted('talleres', lang, 'general');
      }}
      className="flex flex-col sm:flex-row gap-2"
    >
      <label htmlFor="general-waitlist-email" className="sr-only">{g.emailLabel}</label>
      <input
        id="general-waitlist-email"
        type="email"
        name="email_address"
        required
        autoComplete="email"
        placeholder={g.emailPlaceholder}
        disabled={!ready}
        className="flex-1 min-w-0 bg-stone-200 border border-indigo-950/30 px-5 py-3.5 text-indigo-950 placeholder:text-indigo-950/40 focus:outline-none focus:border-violet-500 disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={!ready}
        className="bg-indigo-950 text-stone-100 font-bold px-6 py-3.5 transition-colors duration-300 hover:bg-violet-700 disabled:opacity-60 disabled:hover:bg-indigo-950 whitespace-nowrap"
      >
        {ready ? g.button : g.soon}
      </button>
    </form>
  );
};

export const WorkshopsPage: FC = () => {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const phase = useSalePhase();

  // Kit sends signups back here with ?lista=ok and ?lista=confirmada (both
  // waitlist forms). Read on the client so the page stays static.
  const [status, setStatus] = useState<'none' | 'joined' | 'confirmed'>('none');
  useEffect(() => {
    const lista = new URLSearchParams(window.location.search).get('lista');
    if (lista === 'ok') setStatus('joined');
    if (lista === 'confirmada') setStatus('confirmed');
  }, []);

  return (
    <div>
      <Header />

      {/* Hero in the course's system (stone, ink, a mono bar), like /talleres/que-la-ia-sude. No drops here: they are the course's own mark. */}
      <section className={`bg-stone-200 text-indigo-950 ${PAD} pt-10 pb-4 md:pt-14 md:pb-6`}>
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="flex items-baseline justify-between gap-4 font-mono font-medium uppercase tracking-[0.06em] text-[10px] sm:text-[11px] md:text-[13px] leading-none pb-3 border-b border-indigo-950"
            {...fadeUp(0)}
          >
            <span className="whitespace-nowrap">{c.label}</span>
            <span className="text-right whitespace-nowrap text-violet-700 hidden sm:inline">{c.labelRight}</span>
          </motion.div>
          <motion.h1
            className="mt-12 md:mt-16 text-[15vw] md:text-[11vw] lg:text-[min(9vw,8.5rem)] font-black leading-[0.86] tracking-[-0.045em]"
            {...fadeUp(0.08)}
          >
            {c.title}
            <br />
            <span className="text-violet-500">{c.titleAccent}</span>
          </motion.h1>
          <motion.p className="mt-8 text-2xl sm:text-3xl font-medium leading-tight tracking-[-0.01em] max-w-4xl" {...fadeUp(0.15)}>
            {c.line}
          </motion.p>
        </div>
      </section>

      <section className={`bg-stone-200 ${PAD} py-16 md:py-24`}>
        <div className="max-w-6xl mx-auto">
          {status !== 'none' && (
            <p className="mb-8 bg-indigo-950 text-stone-100 font-semibold border-l-4 border-violet-500 px-6 py-4">
              {status === 'confirmed' ? c.confirmed : c.joined}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Design course: presale from 17 Dec 2026, opens 12 Jan 2027 */}
            <motion.article className="bg-white border border-indigo-950 overflow-hidden flex flex-col" {...fadeUp(0.25)}>
              <TransitionLink href="/talleres/que-la-ia-sude" className="block bg-indigo-950 px-6 pt-8 pb-0 md:px-8" aria-label={COURSE_NAME}>
                <div className="grid grid-cols-3 gap-2 translate-y-6">
                  {DESIGN_COVERS.map((cover, i) => (
                    <div
                      key={cover.src}
                      className={`relative aspect-[4/5] overflow-hidden ring-1 ring-stone-200/20 ${i === 1 ? '-translate-y-4' : ''}`}
                    >
                      <ProtectedImage src={cover.src} alt={cover.alt} fill sizes="(min-width: 768px) 180px, 30vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              </TransitionLink>
              <div className="p-6 md:p-8 pt-12 md:pt-14 flex flex-col gap-4 flex-1">
                <p className="font-mono font-medium text-[11px] tracking-[0.06em] uppercase text-violet-700 pb-3 border-b border-indigo-950">{c.design.kicker}</p>
                <h2 className="text-indigo-950 text-5xl md:text-6xl font-black leading-[0.86] tracking-[-0.045em] mt-2">
                  <CourseWordmark />
                </h2>
                <p className="text-indigo-950 text-xl md:text-2xl font-medium leading-tight tracking-[-0.01em]">{c.design.subtitle}</p>
                <p className="text-indigo-950/70 text-lg leading-snug">{c.design.line}</p>
                <p className="font-mono text-sm text-indigo-950 min-h-[1.25rem]">{phase ? c.design.price(phase) : ''}</p>
                <div className="mt-auto pt-2">
                  <TransitionLink
                    href="/talleres/que-la-ia-sude"
                    className="inline-block bg-indigo-950 text-stone-100 font-bold px-8 py-4 transition-colors duration-300 hover:bg-violet-700"
                  >
                    {c.design.button}
                  </TransitionLink>
                </div>
              </div>
            </motion.article>

            {/* General workshop: waitlist until March 2027 */}
            <motion.article className="bg-white border border-indigo-950 overflow-hidden flex flex-col" {...fadeUp(0.35)}>
              <div className="bg-violet-500 px-6 md:px-8 flex items-end min-h-[220px] md:min-h-[260px] pb-6">
                <p className="text-indigo-950 text-5xl md:text-6xl font-black leading-[0.95] tracking-tight">{c.general.tile}</p>
              </div>
              <div className="p-6 md:p-8 flex flex-col gap-4 flex-1">
                <p className="font-mono font-medium text-[11px] tracking-[0.06em] uppercase text-violet-700 pb-3 border-b border-indigo-950">{c.general.kicker}</p>
                <h2 className="text-indigo-950 text-3xl md:text-4xl font-black leading-[1.05] tracking-tight">{GENERAL_COURSE_NAME}</h2>
                <p className="text-indigo-950/70 text-lg leading-snug">{c.general.line}</p>
                <p className="font-mono text-sm text-indigo-950">{c.general.price}</p>
                <div className="mt-auto pt-2 flex flex-col gap-3">
                  <GeneralForm lang={lang} />
                  <p className="text-indigo-950/50 text-sm">{c.general.fineprint}</p>
                </div>
              </div>
            </motion.article>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
