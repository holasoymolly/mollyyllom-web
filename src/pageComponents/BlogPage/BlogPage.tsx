'use client';

import { FC, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteBanner } from '@/components/QuoteBanner';
import { ProtectedImage } from '@/components/ProtectedImage';
import { TransitionLink } from '@/components/TransitionLink';
import { InnerPage, PageHead, reveal, inner } from '@/components/InnerPage';
import { useLanguage } from '@/context/LanguageContext';
import { activePosts, formatPostDate, postCover, readingMinutes, type Post } from '@/posts';
import b from './blog.module.css';

export const shortDate = (date: string, lang: 'es' | 'en') =>
  new Date(`${date}T12:00:00`)
    .toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' })
    .replace('.', '');

export const BlogPage: FC = () => {
  const { lang, t } = useLanguage();
  const [topic, setTopic] = useState<string | null>(null);
  const [latest, ...rest] = activePosts;

  const T = (p: Post) => ({
    title: lang === 'en' ? p.titleEn : p.title,
    excerpt: lang === 'en' ? p.excerptEn : p.excerpt,
    topic: lang === 'en' ? p.topicEn ?? p.topic : p.topic,
    minutes: readingMinutes(lang === 'en' ? p.paragraphsEn : p.paragraphs),
  });

  // Topics keyed by the Spanish name, so a chosen filter survives the language toggle.
  const topics = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    activePosts.slice(1).forEach((p) => {
      if (!p.topic) return;
      const label = (lang === 'en' ? p.topicEn : undefined) ?? p.topic;
      map.set(p.topic, { label, count: (map.get(p.topic)?.count ?? 0) + 1 });
    });
    return [...map.entries()];
  }, [lang]);
  const shown = topic ? rest.filter((p) => p.topic === topic) : rest;

  return (
    <div>
      <Header />
      <InnerPage>
        <PageHead kicker={t.blog.label} title={t.blog.title} promise={t.blog.subtitle} />

        {!latest ? (
          <p className={b.list}>{t.blog.empty}</p>
        ) : (
          <>
            {/* The latest entry: on the same grid as the head (image under the title, text under
                the intro). Its cover already carries the title, so the title is not repeated beside it. */}
            <motion.section className={b.featWrap} {...reveal}>
              <p className={`${inner.kicker} ${b.featHead}`}>
                {t.blog.latest}
                {T(latest).topic && ` · ${T(latest).topic}`}
              </p>
              <TransitionLink href={`/blog/${latest.slug}`} className={b.feat}>
                {postCover(latest, lang) && (
                  <div className={b.featImg}>
                    <ProtectedImage
                      src={postCover(latest, lang)!}
                      alt={T(latest).title}
                      fill
                      priority
                      sizes="(max-width: 767px) 100vw, 55vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className={b.featText}>
                  <h2 className={postCover(latest, lang) ? 'sr-only' : b.featTitle}>{T(latest).title}</h2>
                  <p className={b.featExcerpt}>{T(latest).excerpt}</p>
                  <span className={b.meta}>
                    {formatPostDate(latest.date, lang)} · {T(latest).minutes} {t.blog.readingTime}
                  </span>
                  <span className={b.readLink}>
                    {t.blog.readCta} <span aria-hidden>→</span>
                  </span>
                </div>
              </TransitionLink>
            </motion.section>

            {rest.length > 0 && (
              <section className={b.list}>
                {topics.length > 1 && (
                  <motion.div className={b.topics} role="group" aria-label={t.blog.topicsLabel} {...reveal}>
                    <button
                      type="button"
                      className={topic === null ? b.on : undefined}
                      aria-pressed={topic === null}
                      onClick={() => setTopic(null)}
                    >
                      {t.blog.all} <sup>{rest.length}</sup>
                    </button>
                    {topics.map(([key, v]) => (
                      <button
                        key={key}
                        type="button"
                        className={topic === key ? b.on : undefined}
                        aria-pressed={topic === key}
                        onClick={() => setTopic(key)}
                      >
                        {v.label} <sup>{v.count}</sup>
                      </button>
                    ))}
                  </motion.div>
                )}
                <ol className={inner.rows}>
                  {shown.map((p) => {
                    const x = T(p);
                    return (
                      <motion.li key={p.slug} {...reveal}>
                        <TransitionLink href={`/blog/${p.slug}`} className={`${inner.row} ${b.post}`}>
                          <time className={b.date} dateTime={p.date}>
                            {shortDate(p.date, lang)}
                          </time>
                          <span className={b.topic}>{x.topic}</span>
                          <span className={b.postText}>
                            <span className={b.postTitle}>{x.title}</span>
                            <span className={b.postExcerpt}>{x.excerpt}</span>
                          </span>
                          {postCover(p, lang) && (
                            <span className={b.thumb} aria-hidden>
                              <ProtectedImage src={postCover(p, lang)!} alt="" fill sizes="230px" className="object-cover" />
                            </span>
                          )}
                        </TransitionLink>
                      </motion.li>
                    );
                  })}
                </ol>
              </section>
            )}
          </>
        )}
      </InnerPage>
      <QuoteBanner />
      <Footer />
    </div>
  );
};
