'use client';

import { TransitionLink } from '@/components/TransitionLink';
import { useLanguage } from '@/context/LanguageContext';
import { COURSE_NAME, COURSE_SUBTITLE } from '@/pageComponents/CoursePage';

/**
 * Slim strip above the home hero announcing the design workshop. Ships with
 * the sales page after the 12 Jan 2027 reveal. Remove it when the launch
 * stops being news; nothing else on the home page depends on it.
 */
export const LaunchNotice = () => {
  const { lang } = useLanguage();
  const label =
    lang === 'es'
      ? `${COURSE_NAME}, ${COURSE_SUBTITLE}`
      : `${COURSE_NAME} (in Spanish)`;

  return (
    <TransitionLink
      href="/talleres/diseno-con-ia"
      className="group block bg-violet-500 text-stone-200 px-6 sm:px-10 md:px-16 lg:px-24 py-2.5 text-sm transition-colors duration-300 hover:bg-violet-400"
    >
      <span className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-indigo-950 mr-2">
        {lang === 'es' ? 'Nuevo' : 'New'}
      </span>
      <span className="font-semibold">{label}</span>{' '}
      <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
    </TransitionLink>
  );
};
