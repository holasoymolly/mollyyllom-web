'use client';

import { FC, ReactNode, useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import s from './inner.module.css';

/** Subtle entrance for each block as it comes into view (same as the case pages). */
export const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -8% 0px' },
  transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] },
} as const;

export const pad = (n: number) => String(n).padStart(2, '0');

/** Page wrapper: site colours, margins, and the thin reading-progress bar on long pages. */
export const InnerPage: FC<{ children: ReactNode; progress?: boolean }> = ({ children, progress }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return (
    <div className={s.root}>
      {progress && <motion.div className={s.progress} style={{ scaleX }} aria-hidden />}
      {children}
    </div>
  );
};

interface PageHeadProps {
  kicker: string;
  /** A string, or two lines with the second in violet: `['Marca y sitio,', 'con la misma mano.']`. */
  title: string | [string, string];
  promise?: string;
  /** An image below the head, near full bleed. */
  media?: ReactNode;
  /** One line of facts under the media; the last one can carry the "available" dot. */
  meta?: string[];
  metaLive?: string;
}

/** The head every inner page opens with: label, big title, one line, then the image. */
export const PageHead: FC<PageHeadProps> = ({ kicker, title, promise, media, meta, metaLive }) => (
  <>
    <section className={promise ? s.head : `${s.head} ${s.headSolo}`}>
      <div className={s.headText}>
        <p className={s.kicker}>{kicker}</p>
        <h1 className={s.title}>
          {typeof title === 'string' ? (
            title
          ) : (
            <>
              {title[0]}
              <br />
              <span className={s.titleAccent}>{title[1]}</span>
            </>
          )}
        </h1>
      </div>
      {promise && <p className={s.promise}>{promise}</p>}
    </section>
    {media && <div className={s.media}>{media}</div>}
    {(meta?.length || metaLive) && (
      <ul className={s.meta}>
        {meta?.map((m) => <li key={m}>{m}</li>)}
        {metaLive && (
          <li>
            <span className={s.dot} aria-hidden />
            {metaLive}
          </li>
        )}
      </ul>
    )}
  </>
);

interface ChaptersProps {
  chapters: { id: string; label: string }[];
  label: string;
  children: ReactNode;
}

/** Sticky chapter index on desktop, a thin chapter bar on phones, as on the case pages. */
export const Chapters: FC<ChaptersProps> = ({ chapters, label, children }) => {
  const [active, setActive] = useState(-1);
  const ids = chapters.map((c) => c.id).join(',');
  useEffect(() => {
    const els = ids.split(',').map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const y = window.innerHeight * 0.35;
      let k = -1;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top < y) k = i;
      });
      setActive(k);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ids]);

  return (
    <div className={s.body}>
      <nav className={s.index} aria-label={label}>
        <ol>
          {chapters.map((c, i) => (
            <li key={c.id}>
              <a href={`#${c.id}`} className={i === active ? s.on : undefined} aria-current={i === active ? 'true' : undefined}>
                <span className={s.num}>{pad(i + 1)}</span>
                <span>{c.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className={s.main}>
        <div className={s.currentWrap} aria-hidden>
          <div className={`${s.current} ${active < 0 ? s.currentIdle : ''}`}>
            <span className={s.num}>{pad(Math.max(active, 0) + 1)}</span>
            <span>{chapters[Math.max(active, 0)]?.label}</span>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
};

interface ChapterProps {
  id: string;
  n: number;
  total: number;
  label: string;
  /** A string, or a node when part of it is in violet. */
  heading: ReactNode;
  lead?: string;
  children?: ReactNode;
}

/** One chapter: kicker and count over a hairline, the heading, an optional lead, then its blocks. */
export const Chapter: FC<ChapterProps> = ({ id, n, total, label, heading, lead, children }) => (
  <section id={id} className={s.chapter}>
    <motion.div {...reveal}>
      <div className={s.chapterRow}>
        <span className={s.kicker}>
          {pad(n)}
          {label !== heading && ` · ${label}`}
        </span>
        <span className={s.chapterCount}>
          {pad(n)} / {pad(total)}
        </span>
      </div>
      <h2 className={s.heading}>{heading}</h2>
      {lead && <p className={s.lead}>{lead}</p>}
    </motion.div>
    {children}
  </section>
);

/** Shared class names for blocks built by each page (rows, buttons, dot, labels). */
export { s as inner };
