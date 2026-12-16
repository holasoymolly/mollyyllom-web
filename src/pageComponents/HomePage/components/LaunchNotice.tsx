'use client';

import { TransitionLink } from '@/components/TransitionLink';
import { useLanguage } from '@/context/LanguageContext';
import { COURSE_NAME, COURSE_SUBTITLE, Gota } from '@/pageComponents/CoursePage';

/**
 * Slim strip above the home hero announcing the design course. Ships with
 * the sales page on the 15 Dec 2026 reveal. Remove it when the launch
 * stops being news; nothing else on the home page depends on it.
 */
export const LaunchNotice = () => {
  const { lang } = useLanguage();
  const label =
    lang === 'es'
      ? `${COURSE_NAME} · ${COURSE_SUBTITLE}`
      : `${COURSE_NAME} (in Spanish)`;

  return (
    <TransitionLink
      href="/talleres/que-la-ia-sude"
      className="group flex items-center gap-x-3 bg-violet-600 text-white px-6 sm:px-10 md:px-16 lg:px-24 py-2.5 text-sm transition-colors duration-300 hover:bg-violet-700"
    >
      <span className="inline-flex items-center gap-1.5 shrink-0 font-mono text-[11px] font-medium tracking-[0.06em] uppercase text-violet-100">
        <Gota className="w-2 h-auto" />
        {lang === 'es' ? 'Nuevo' : 'New'}
      </span>
      <span className="min-w-0">
        <span className="font-semibold">{label}</span>{' '}
        <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
      </span>
    </TransitionLink>
  );
};
