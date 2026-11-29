'use client';

import { FC, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProtectedImage } from '@/components/ProtectedImage';
import { TransitionLink } from '@/components/TransitionLink';
import { InnerPage, PageHead, Chapters, Chapter, reveal, pad, inner } from '@/components/InnerPage';
import { Carousel } from '@/pageComponents/ProjectPage/story/Carousel';
import { useLanguage } from '@/context/LanguageContext';
import { trackAssetDownloaded, trackBookingCTAClicked } from '@/lib/analytics';
import { BOOKING_CALL_URL } from '@/lib/booking';
import { RESUME_PDF_URL } from '@/lib/resume';
import c from './conoceme.module.css';

const IDS = ['quien-soy', 'trayectoria', 'lo-que-hago', 'con-quien', 'como-trabajo', 'disponible'];

/** Santo Domingo's time, ticking: the "right now" next to the availability. */
const Clock: FC<{ label: string; lang: 'es' | 'en' }> = ({ label, lang }) => {
  const [now, setNow] = useState('');
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString(lang === 'es' ? 'es-DO' : 'en-US', {
          timeZone: 'America/Santo_Domingo',
          hour: '2-digit',
          minute: '2-digit',
        }),
      );
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [lang]);
  return (
    <span className={c.clock}>
      <span className={inner.dot} aria-hidden />
      {label} · <b>{now}</b>
    </span>
  );
};

type Client = { name: string; detail: string; year: string; slug: string };
/** slug → hero image of each case this page links to, built on the server (see conocemeCovers). */
export type Covers = Record<string, string>;

/** The clients, in rows, each linking to its case. With a mouse, the case cover follows the pointer. */
const Clients: FC<{ items: Client[]; covers: Covers }> = ({ items, covers }) => {
  const peek = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, cx: 0, cy: 0, raf: 0 });
  const [src, setSrc] = useState<string | null>(null);
  const [on, setOn] = useState(false);
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches), []);
  useEffect(() => () => cancelAnimationFrame(pos.current.raf), []);

  const follow = () => {
    const p = pos.current;
    p.cx += (p.x - p.cx) * 0.18;
    p.cy += (p.y - p.cy) * 0.18;
    if (peek.current) peek.current.style.transform = `translate(${p.cx}px, ${p.cy}px)`;
    p.raf = requestAnimationFrame(follow);
  };
  const aim = (e: React.MouseEvent) => {
    pos.current.x = e.clientX + 24;
    pos.current.y = e.clientY - 90;
  };

  return (
    <>
      <ul className={inner.rows}>
        {items.map((it) => {
          const cover = covers[it.slug];
          if (!cover) return null;
          return (
            <li key={it.slug + it.name}>
              <TransitionLink
                href={`/proyectos/${it.slug}`}
                className={`${inner.row} ${c.client}`}
                onMouseEnter={(e) => {
                  if (!fine) return;
                  aim(e);
                  pos.current.cx = pos.current.x;
                  pos.current.cy = pos.current.y;
                  cancelAnimationFrame(pos.current.raf);
                  follow();
                  setSrc(cover);
                  setOn(true);
                }}
                onMouseMove={aim}
                onMouseLeave={() => setOn(false)}
              >
                <span className={c.clientName}>{it.name}</span>
                <span className={c.clientDetail}>{it.detail}</span>
                <span className={c.clientYear}>{it.year}</span>
                <span className={`${inner.arrow} ${c.arrowCol}`} aria-hidden>
                  →
                </span>
                <span className={c.thumb} aria-hidden>
                  <ProtectedImage src={cover} alt="" fill sizes="144px" className="object-cover" />
                </span>
              </TransitionLink>
            </li>
          );
        })}
      </ul>
      {fine && (
        <div
          ref={peek}
          className={`${c.peek} ${on ? c.peekOn : ''}`}
          aria-hidden
          onTransitionEnd={() => {
            if (!on) cancelAnimationFrame(pos.current.raf);
          }}
        >
          {src && <ProtectedImage src={src} alt="" fill sizes="340px" className="object-cover" />}
        </div>
      )}
    </>
  );
};

export const ConocemePage: FC<{ covers: Covers }> = ({ covers }) => {
  const { lang, t } = useLanguage();
  const a = t.about;
  const total = IDS.length;
  const ch = (i: number) => ({ id: IDS[i], n: i + 1, total, label: a.chapters[i], heading: a.chapters[i] });

  return (
    <div>
      <Header />
      <InnerPage progress>
        <PageHead
          kicker={a.kicker}
          title={a.title}
          promise={a.promise}
          media={
            <div className={c.cover}>
              <ProtectedImage
                src="/img/molly/molly-conoceme-portada-2025.webp"
                alt={a.photoAlt}
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </div>
          }
          meta={a.meta}
          metaLive={a.metaAvailable}
        />

        <Chapters chapters={IDS.map((id, i) => ({ id, label: a.chapters[i] }))} label={a.chaptersLabel}>
          <Chapter {...ch(0)}>
            <motion.div className={`${c.bio} ${inner.block}`} {...reveal}>
              {a.bio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </motion.div>
            <div className={c.stats}>
              {a.stats.map((st, i) => (
                <motion.div key={st.value} className={c.stat} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }}>
                  <span className={c.statValue}>{st.value}</span>
                  <span className={c.statLabel}>{st.label}</span>
                </motion.div>
              ))}
            </div>
          </Chapter>

          <Chapter {...ch(1)} lead={a.pathIntro}>
            <motion.div className={`${c.path} ${inner.block}`} {...reveal}>
              <Carousel label={a.pathLabel} prevLabel={a.prev} nextLabel={a.next}>
                {a.timeline.map((y) => (
                  <article key={y.year + y.title} className={c.year}>
                    <span className={c.yearNum}>{y.year}</span>
                    <h3>{y.title}</h3>
                    <p>{y.text}</p>
                    {y.slug && covers[y.slug] && (
                      <TransitionLink href={`/proyectos/${y.slug}`} className={c.toCase}>
                        {a.seeCase} →
                      </TransitionLink>
                    )}
                  </article>
                ))}
              </Carousel>
            </motion.div>
            <motion.ul className={c.school} {...reveal}>
              {a.school.map((sc) => (
                <li key={sc.title}>
                  <span>{sc.title}</span>
                  <span>{sc.place}</span>
                </li>
              ))}
            </motion.ul>
          </Chapter>

          <Chapter {...ch(2)}>
            <ol className={`${inner.rows} ${inner.block}`}>
              {t.home.services.map((sv, i) => (
                <motion.li key={sv.title} {...reveal}>
                  <div className={`${inner.row} ${c.svc}`}>
                    <span className={c.svcNum}>{pad(i + 1)}</span>
                    <span className={c.svcTitle}>{sv.title}</span>
                    <span className={c.svcText}>{sv.description}</span>
                  </div>
                </motion.li>
              ))}
            </ol>
          </Chapter>

          <Chapter {...ch(3)} lead={a.clientsIntro}>
            <motion.div className={inner.block} {...reveal}>
              <Clients items={a.clients} covers={covers} />
            </motion.div>
          </Chapter>

          <Chapter {...ch(4)}>
            <motion.div className={inner.block} {...reveal}>
              <p className={c.how}>{a.how}</p>
              <p className={c.howNote}>{a.howNote}</p>
            </motion.div>
            <ul className={`${inner.rows} ${inner.block}`}>
              {a.tools.map((tl) => (
                <motion.li key={tl.label} {...reveal}>
                  <div className={`${inner.row} ${c.tools}`}>
                    <span className={c.toolsLabel}>{tl.label}</span>
                    <span className={c.toolsList}>{tl.list}</span>
                  </div>
                </motion.li>
              ))}
            </ul>
          </Chapter>

          <Chapter
            {...ch(5)}
            heading={
              <>
                {a.ctaHeadline} <em className={c.ctaAccent}>{a.ctaHighlight}</em>
              </>
            }
          >
            <motion.div className={`${c.avail} ${inner.block}`} {...reveal}>
              <div className={c.availPhoto}>
                <ProtectedImage
                  src="/img/molly/molly-conoceme-cierre-garabatos.webp"
                  alt={a.closingPhotoAlt}
                  fill
                  sizes="(max-width: 767px) 100vw, 34vw"
                  className="object-cover"
                />
              </div>
              <div>
                <p className={c.availText}>{a.availability}</p>
                <Clock label={a.clock} lang={lang} />
                <div className={inner.btns}>
                  <a
                    href={BOOKING_CALL_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => trackBookingCTAClicked('conoceme', lang)}
                    className={`${inner.btn} ${inner.btnSolid}`}
                  >
                    {a.ctaButton}
                  </a>
                  <a
                    href={RESUME_PDF_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => trackAssetDownloaded(a.cv, RESUME_PDF_URL, lang)}
                    className={`${inner.btn} ${inner.btnGhost}`}
                  >
                    {a.cv} <span aria-hidden>↓</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </Chapter>
        </Chapters>
      </InnerPage>
      <Footer />
    </div>
  );
};
