'use client';

import { amplitudeTrack } from '@/amplitude';
import type { Language } from '@/i18n/translations';

/** No-ops outside production, where the SDK is never loaded (see src/amplitude.ts). */
const track = (name: string, props: Record<string, unknown>) => amplitudeTrack(name, props);

/**
 * Named conversion events for Amplitude.
 *
 * Autocapture already records every click, page view and form interaction as a
 * generic `[Amplitude] Element Clicked` / `Page Viewed` event. These helpers
 * exist for the handful of high-intent actions worth building funnels and
 * charts on, so they get a stable name instead of being identified by CSS
 * selector — which would break the moment the markup changes.
 *
 * Keep event names stable: renaming one in code splits its history in Amplitude.
 */

/** Which page the interaction happened on. */
type Surface =
  | 'home'
  | 'conoceme'
  | 'contacto'
  | 'descargas'
  | 'empresas'
  | 'empresas-fotos'
  | 'proyecto'
  | 'blog'
  | 'talleres'
  | 'curso'
  | 'footer';

/** Clicked through to the Google Calendar booking page for the free 30-min call (Calendly until Nov 2026). */
export const trackBookingCTAClicked = (location: Surface, lang: Language) =>
  track('Booking CTA Clicked', { location, lang });

/** Clicked through to the Payhip checkout for the paid 1-h mentorship: a purchase intent, not just a lead. */
export const trackMentorshipCTAClicked = (location: Surface, lang: Language) =>
  track('Mentorship CTA Clicked', { location, lang });

/** Clicked through to the project quote form, the design-client counterpart to a booking. */
export const trackQuoteCTAClicked = (location: Surface, lang: Language) =>
  track('Quote CTA Clicked', { location, lang });

/** Clicked the hola@mollyyllom.com mailto link. */
export const trackEmailCTAClicked = (location: Surface, lang: Language) =>
  track('Email CTA Clicked', { location, lang });

/** Submitted the newsletter email form (sent to Kit). */
export const trackNewsletterSignupSubmitted = (location: Surface, lang: Language) =>
  track('Newsletter Signup Submitted', { location, lang });

/**
 * Submitted a workshops waitlist form on /talleres (sent to Kit). `list` tells
 * the waitlists apart: 'diseno' was the design course's (until the 12 Jan
 * 2027 reveal; older events carry no `list`), 'general' the general workshop's.
 */
export const trackWaitlistSignupSubmitted = (
  location: Surface,
  lang: Language,
  list?: 'diseno' | 'general',
) => track('Waitlist Signup Submitted', list ? { location, lang, list } : { location, lang });

/**
 * Submitted the signup form for a free live class to Kit (form "Clase gratis
 * 17 dic (web)", added Dec 2026). `classDate` tells future monthly classes apart.
 */
export const trackClassSignupSubmitted = (location: Surface, lang: Language, classDate: string) =>
  track('Class Signup Submitted', { location, lang, classDate });

/**
 * Clicked the buy button on a workshop sales page (/talleres/<slug>), which
 * opens the Payhip checkout. `priceUsd` is the price shown at that moment, so
 * the list, launch and regular windows can be told apart in one series.
 */
export const trackCoursePurchaseClicked = (
  courseSlug: string,
  priceUsd: number,
  lang: Language,
) => track('Course Purchase Clicked', { location: 'talleres', courseSlug, priceUsd, lang });

/** Opened a downloadable asset from /descargas. */
export const trackAssetDownloaded = (
  assetTitle: string,
  assetUrl: string,
  lang: Language,
) => track('Asset Downloaded', { assetTitle, assetUrl, lang });

/** Viewed a single case study — shows which work attracts the most interest. */
export const trackProjectViewed = (
  projectSlug: string,
  projectTitle: string,
  lang: Language,
) => track('Project Viewed', { projectSlug, projectTitle, lang });

/**
 * Read a blog entry. The blog exists to give her a reason to reappear to people
 * who already know her work, so which entry travels well is the whole signal.
 * `articleTitle` is always the Spanish title, so one entry stays one series
 * whichever language it was read in.
 */
export const trackArticleViewed = (
  articleSlug: string,
  articleTitle: string,
  lang: Language,
) => track('Article Viewed', { articleSlug, articleTitle, lang });
