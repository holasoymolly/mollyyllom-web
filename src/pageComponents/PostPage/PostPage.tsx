'use client';

import { FC, ReactNode, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteBanner } from '@/components/QuoteBanner';
import { ProtectedImage } from '@/components/ProtectedImage';
import { TransitionLink } from '@/components/TransitionLink';
import { InnerPage, reveal, inner } from '@/components/InnerPage';
import { useLanguage } from '@/context/LanguageContext';
import { activePosts, formatPostDate, postCover, postsBySlug, readingMinutes, type Post } from '@/posts';
import { trackArticleViewed } from '@/lib/analytics';
import { shortDate } from '@/pageComponents/BlogPage/BlogPage';
import b from '@/pageComponents/BlogPage/blog.module.css';

/**
 * Links inside a paragraph, written the Markdown way: `[the IBM article](https://…)`.
 * Only external links, so a plain anchor that opens in a new tab, never
 * TransitionLink. Everything else in the paragraph stays plain text.
 */
const INLINE_LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    const start = match.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      <a key={start} href={match[2]} target="_blank" rel="noopener noreferrer">
        {match[1]}
      </a>,
    );
    last = start + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

interface PostPageProps {
  slug: string;
}

export const PostPage: FC<PostPageProps> = ({ slug }) => {
  const { lang, t } = useLanguage();
  const post = postsBySlug[slug];

  // Newest first, so the entry before this one in the array is the newer one.
  const index = activePosts.findIndex((p) => p.slug === slug);
  const newerPost = index > 0 ? activePosts[index - 1] : null;
  const olderPost = index > -1 && index < activePosts.length - 1 ? activePosts[index + 1] : null;

  // Fire once per entry. `lang` is read through a ref so toggling the language
  // mid-read doesn't count as a second view, matching Project Viewed.
  const langRef = useRef(lang);
  langRef.current = lang;
  useEffect(() => {
    if (!post) return;
    trackArticleViewed(post.slug, post.title, langRef.current);
  }, [post]);

  if (!post) {
    return (
      <div>
        <Header />
        <InnerPage>
          <main className={b.article}>
            <div className={b.postHead}>
              <h1 className={b.postH1}>{t.blog.notFound}</h1>
              <p className={b.para}>{t.blog.notFoundSub}</p>
            </div>
            <div className={inner.btns}>
              <TransitionLink href="/blog" className={`${inner.btn} ${inner.btnSolid}`}>
                {t.blog.viewAll}
              </TransitionLink>
            </div>
          </main>
        </InnerPage>
        <Footer />
      </div>
    );
  }

  const title = lang === 'en' ? post.titleEn : post.title;
  const topic = lang === 'en' ? post.topicEn ?? post.topic : post.topic;
  const paragraphs = lang === 'en' ? post.paragraphsEn : post.paragraphs;
  const [lead, ...body] = paragraphs;
  const more = [
    newerPost && { p: newerPost, label: t.blog.newer },
    olderPost && { p: olderPost, label: t.blog.older },
  ].filter(Boolean) as { p: Post; label: string }[];

  return (
    <div>
      <Header />
      <InnerPage progress>
        <article className={b.article}>
          <header className={b.postHead}>
            <div>
              <TransitionLink href="/blog" className={b.back}>
                <span aria-hidden>←</span>
                {t.blog.backLink}
              </TransitionLink>
              {topic && <p className={inner.kicker}>{topic}</p>}
            </div>
            <h1 className={b.postH1}>{title}</h1>
            <p className={b.meta}>
              <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time> · {readingMinutes(paragraphs)}{' '}
              {t.blog.readingTime}
            </p>
          </header>

          <div className={b.body}>
            {lead && <p className={b.lead}>{renderInline(lead)}</p>}
            {body.map((paragraph) => (
              // `pre-line` so a paragraph holding a list keeps its line breaks,
              // which is how her posts are actually written.
              <p key={paragraph} className={b.para}>
                {renderInline(paragraph)}
              </p>
            ))}

            {/* The LinkedIn original, credited rather than hidden. External, so
                a plain anchor and not TransitionLink. */}
            {post.linkedinUrl && (
              <a href={post.linkedinUrl} target="_blank" rel="noopener noreferrer" className={b.original}>
                {t.blog.originalPost}
              </a>
            )}
          </div>
        </article>

        {/* Keep reading: the newer and the older entry, the page's only closing. */}
        {more.length > 0 && (
          <motion.section className={b.more} {...reveal}>
            <p className={`${inner.kicker} ${b.moreHead}`}>{t.blog.keepReading}</p>
            <ul className={inner.rows}>
              {more.map(({ p, label }) => (
                <li key={p.slug}>
                  <TransitionLink href={`/blog/${p.slug}`} className={`${inner.row} ${b.post} ${b.next}`}>
                    <span className={b.date}>
                      {label}
                      <br />
                      {shortDate(p.date, lang)}
                    </span>
                    <span className={b.postText}>
                      <span className={b.postTitle}>{lang === 'en' ? p.titleEn : p.title}</span>
                    </span>
                    {postCover(p, lang) && (
                      <span className={b.thumb} aria-hidden>
                        <ProtectedImage src={postCover(p, lang)!} alt="" fill sizes="230px" className="object-cover" />
                      </span>
                    )}
                    <span className={inner.arrow} aria-hidden>
                      →
                    </span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </motion.section>
        )}
      </InnerPage>
      <QuoteBanner />
      <Footer />
    </div>
  );
};
