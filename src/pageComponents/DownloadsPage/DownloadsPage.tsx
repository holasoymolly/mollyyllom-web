'use client';

import { FC, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteBanner } from '@/components/QuoteBanner';
import { ProtectedImage } from '@/components/ProtectedImage';
import { TransitionLink } from '@/components/TransitionLink';
import { InnerPage, PageHead, reveal, pad, inner } from '@/components/InnerPage';
import { useLanguage } from '@/context/LanguageContext';
import { trackAssetDownloaded } from '@/lib/analytics';
import { downloadData } from './downloadData';
import d from './downloads.module.css';

/** The CVs first, then the templates and checklists: two groups, each a gallery of large previews. */
const GROUPS = [
  [0, 1],
  [2, 3, 4, 5],
];

export const DownloadsPage: FC = () => {
  const { lang, t } = useLanguage();

  const card = (index: number, k: number): ReactNode => {
    const item = downloadData[index];
    if (!item) return null;
    const title = t.downloads.items[index];
    const href = typeof item.downloadUrl === 'string' ? item.downloadUrl : item.downloadUrl[lang];
    const cta = item.action === 'view' ? t.downloads.viewCta : t.downloads.downloadCta;
    const onClick = () => trackAssetDownloaded(title, href, lang);
    const body = (
      <>
        <span className={d.preview}>
          <ProtectedImage src={(lang === 'en' ? item.imageEn : undefined) ?? item.image} alt={title} fill sizes="(max-width: 767px) 100vw, 45vw" className="object-cover" />
        </span>
        <span className={d.caption}>
          <span className={d.num}>{pad(index + 1)}</span>
          <span className={d.title}>{title}</span>
          <span className={d.cta}>
            {cta} <span aria-hidden>{item.action === 'view' ? '→' : '↓'}</span>
          </span>
        </span>
      </>
    );
    return (
      <motion.li key={index} {...reveal} transition={{ ...reveal.transition, delay: (k % 2) * 0.08 }}>
        {item.external ? (
          <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={d.card}>
            {body}
          </a>
        ) : (
          <TransitionLink href={href} onClick={onClick} className={d.card}>
            {body}
          </TransitionLink>
        )}
      </motion.li>
    );
  };

  return (
    <div>
      <Header />
      <InnerPage>
        <PageHead kicker={t.downloads.label} title={t.downloads.title} promise={t.downloads.subtitle} />
        <div className={d.wrap}>
          {GROUPS.map((g, gi) => (
            <section key={gi} className={d.group}>
              <motion.p className={`${inner.kicker} ${d.groupHead}`} {...reveal}>
                {t.downloads.groups[gi]}
              </motion.p>
              <ul className={d.grid}>{g.map((i, k) => card(i, k))}</ul>
            </section>
          ))}
        </div>
      </InnerPage>
      <QuoteBanner />
      <Footer />
    </div>
  );
};
