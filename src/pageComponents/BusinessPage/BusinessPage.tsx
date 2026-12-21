'use client';

import { FC } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TransitionLink } from '@/components/TransitionLink';
import { ProtectedImage } from '@/components/ProtectedImage';
import { InnerPage, PageHead, Chapters, Chapter, reveal, pad, inner } from '@/components/InnerPage';
import { useLanguage } from '@/context/LanguageContext';
import { projectTitle } from '@/lib/projectTitle';
import type { GridItem } from '@/lib/projectSlices';
import { trackBookingCTAClicked, trackEmailCTAClicked } from '@/lib/analytics';
import { BOOKING_CALL_URL } from '@/lib/booking';
import e from './business.module.css';

/**
 * The page cold outreach and the email signature point at. The home page
 * speaks to recruiters (availability block, resume), so a business owner
 * landing there read "looking for a job". This one speaks only to companies
 * commissioning brand and website work: no availability, no resume.
 */

const IDS = ['lo-que-hago', 'fotos-de-producto', 'trabajos', 'como-trabajo', 'contacto'];
const BSV = '/img/projects/b-safe-vistas/piezas';
const oneLine = (s: string) => s.replace('\n', ' ');

/** `cases` comes from the route (businessGridItems in src/lib/projectSlices.ts). */
export const BusinessPage: FC<{ cases: GridItem[] }> = ({ cases }) => {
  const { lang, t } = useLanguage();
  const b = t.business;
  const [titleFirst, ...titleRest] = b.title.split('\n');
  const mailto = `mailto:hola@mollyyllom.com?subject=${encodeURIComponent(b.emailSubject)}`;
  const photosMailto = `mailto:hola@mollyyllom.com?subject=${encodeURIComponent(b.photosSubject)}`;
  const labels = [b.offerLabel, b.photosLabel, b.casesLabel, b.processLabel, b.ctaLabel];
  const ch = (i: number, heading: string) => ({ id: IDS[i], n: i + 1, total: IDS.length, label: labels[i], heading });

  return (
    <div>
      <Header />
      <InnerPage progress>
        <PageHead kicker={b.label} title={[titleFirst, titleRest.join(' ')]} />
        <motion.section className={e.intro} {...reveal}>
          <p>{b.intro}</p>
          <a href={mailto} onClick={() => trackEmailCTAClicked('empresas', lang)} className={`${inner.btn} ${inner.btnSolid}`}>
            {b.emailCta}
          </a>
        </motion.section>

        <Chapters chapters={IDS.map((id, i) => ({ id, label: labels[i] }))} label={b.label}>
          <Chapter {...ch(0, oneLine(b.offerTitle))}>
            <ol className={`${inner.rows} ${inner.block}`}>
              {b.offer.map((item, i) => (
                <motion.li key={item.title} {...reveal}>
                  <div className={`${inner.row} ${e.offer}`}>
                    <span className={e.num}>{pad(i + 1)}</span>
                    <span className={e.offerTitle}>{item.title}</span>
                    <span className={e.text}>{item.description}</span>
                  </div>
                </motion.li>
              ))}
            </ol>
          </Chapter>

          <Chapter {...ch(1, oneLine(b.photosTitle))} lead={b.photosBody}>
            <div className={`${e.pair} ${inner.block}`}>
              {[
                { src: `${BSV}/origen-foto.webp`, alt: b.photosAltBefore, label: b.photosBefore },
                { src: `${BSV}/origen-vista.webp`, alt: b.photosAltAfter, label: b.photosAfter },
              ].map((img, i) => (
                <motion.figure key={img.src} {...reveal} transition={{ ...reveal.transition, delay: i * 0.12 }}>
                  <ProtectedImage src={img.src} alt={img.alt} quality={90} sizes="(max-width: 767px) 100vw, 36vw" className="w-full h-auto" />
                  <figcaption className={e.caseLabel}>{img.label}</figcaption>
                </motion.figure>
              ))}
            </div>
            <motion.p className={e.pairNote} {...reveal}>
              {b.photosNote}{' '}
              <TransitionLink href="/proyectos/b-safe-vistas" className={e.caseLink}>
                {b.photosCase} <span aria-hidden>→</span>
              </TransitionLink>
            </motion.p>
            <ol className={`${inner.rows} ${inner.block}`}>
              {b.photosSteps.map((step, i) => (
                <motion.li key={step.title} {...reveal}>
                  <div className={`${inner.row} ${e.offer}`}>
                    <span className={e.num}>{pad(i + 1)}</span>
                    <span className={e.offerTitle}>{step.title}</span>
                    <span className={e.text}>{step.description}</span>
                  </div>
                </motion.li>
              ))}
            </ol>
            <motion.div className={inner.btns} {...reveal}>
              <a href={photosMailto} onClick={() => trackEmailCTAClicked('empresas-fotos', lang)} className={`${inner.btn} ${inner.btnSolid}`}>
                {b.photosCta}
              </a>
            </motion.div>
          </Chapter>

          <Chapter {...ch(2, oneLine(b.casesTitle))}>
            <ul className={`${e.cases} ${inner.block}`}>
              {cases.map((item, i) => (
                <motion.li key={item.slug} {...reveal} transition={{ ...reveal.transition, delay: (i % 2) * 0.08 }}>
                  <TransitionLink href={`/proyectos/${item.slug}`} className={e.case}>
                    <span className={e.caseImg}>
                      <ProtectedImage
                        src={item.portfolioImage}
                        alt={projectTitle(item, lang)}
                        fill
                        lazyVideo
                        sizes="(max-width: 767px) 100vw, 36vw"
                        className="object-cover"
                      />
                    </span>
                    <span className={e.caseLabel}>
                      {(lang === 'en' ? item.gridLabelEn : item.gridLabel) ?? t.portfolio.brandingLabel}
                    </span>
                    <span className={e.caseTitle}>
                      {projectTitle(item, lang)} <span aria-hidden>→</span>
                    </span>
                  </TransitionLink>
                </motion.li>
              ))}
            </ul>
          </Chapter>

          <Chapter {...ch(3, oneLine(b.processTitle))}>
            <ol className={`${inner.rows} ${inner.block}`}>
              {b.process.map((step, i) => (
                <motion.li key={step.title} {...reveal}>
                  <div className={`${inner.row} ${e.offer}`}>
                    <span className={e.num}>{pad(i + 1)}</span>
                    <span className={e.offerTitle}>{step.title}</span>
                    <span className={e.text}>{step.description}</span>
                  </div>
                </motion.li>
              ))}
            </ol>
            <motion.p className={e.payment} {...reveal}>
              {b.paymentNote}
            </motion.p>
          </Chapter>

          <Chapter {...ch(4, b.ctaTitle)} lead={b.ctaBody}>
            <motion.div className={inner.btns} {...reveal}>
              <a href={mailto} onClick={() => trackEmailCTAClicked('empresas', lang)} className={`${inner.btn} ${inner.btnSolid}`}>
                {b.emailCta}
              </a>
              <a
                href={BOOKING_CALL_URL}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackBookingCTAClicked('empresas', lang)}
                className={`${inner.btn} ${inner.btnGhost}`}
              >
                {b.callCta}
              </a>
            </motion.div>
          </Chapter>
        </Chapters>
      </InnerPage>
      <Footer />
    </div>
  );
};
