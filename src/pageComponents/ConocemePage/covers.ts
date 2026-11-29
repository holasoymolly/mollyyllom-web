import { projectsBySlug } from '@/projects';
import { translations } from '@/i18n/translations';
import type { Covers } from './ConocemePage';

/**
 * The hero image of every case Conóceme links to (its path and its clients),
 * read on the server so the page never ships the whole projects file to the
 * browser (that added about 110 kB to it). A slug without a case is left out,
 * and the page then shows that row without a link.
 */
export function conocemeCovers(): Covers {
  const a = translations.es.about;
  const slugs = new Set<string>([...a.clients.map((c) => c.slug), ...a.timeline.flatMap((t) => (t.slug ? [t.slug] : []))]);
  const out: Covers = {};
  slugs.forEach((slug) => {
    const p = projectsBySlug[slug];
    if (p) out[slug] = p.heroImage;
  });
  return out;
}
