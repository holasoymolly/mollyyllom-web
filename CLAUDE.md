# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev             # Start development server on localhost:3000
npm run build           # Build for production (runs prebuild → image manifest first)
npm run lint            # Run ESLint
npm run image-manifest  # Regen src/lib/image-dimensions.json (needed when new assets are added to public/img/, including .mp4/.webm — those require ffprobe / ffmpeg installed)
npm run image-variants  # Pre-render public/img/ rasters as WebP sizes in public/img-r/ (commit them with the new image)
```

> **Images never go through Vercel's optimizer.** On 26 Nov 2026 the Hobby plan's image-optimization quota ran out and every `/_next/image` request not already cached answered `402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED`: desktop looked fine (its widths were cached), phones got broken images. Since then `next.config.ts` uses a custom loader (`src/lib/imageLoader.ts`) that points next/image at static WebP variants in `public/img-r/` (widths and quality in `src/lib/image-variants.json`), made by `scripts/generate-image-variants.js`. `prebuild` runs it too, so a forgotten variant still gets made on Vercel, but **commit the variants with every new image** so builds stay fast. Never switch back to the default loader.

No test suite is configured.

> ⚠️ **`ffprobe` must be on PATH before running `npm run build`.** The `prebuild` hook regenerates `src/lib/image-dimensions.json`, and without `ffprobe` it **silently drops every `.mp4` / `.webm` / `.mov` entry** instead of failing. The build still succeeds, so it is easy to commit the stripped manifest by accident and lose the CLS-free sizing on every video. After any build, check `git diff src/lib/image-dimensions.json`; if video entries disappeared, `git checkout --` that file and install ffmpeg before rebuilding.

---

## Typography

**Roboto is the brand's primary face and IBM Plex Mono the secondary** (labels, micro-copy, `font-mono`). Both load through `next/font/local` in `src/app/fonts.ts` (imported by `src/app/RootDocument.tsx`) as the CSS variables `--font-roboto` and `--font-plex-mono`; `globals.css` (body) and `tailwind.config.ts` (`font-sans`, `font-mono`) read those variables. Molly chose Roboto in Oct 2024. On 23 May 2026 a cleanup removed the `next/font` import on the belief that `body { font-family: Arial, Helvetica }` already won. It didn't: the next/font class on `<body>` outranks the element selector, so from that day the site rendered in Arial, and later design work copied "Helvetica" from this CSS. Never remove or swap these fonts without asking Molly. The brand's typography guide lives in her Claude workspace (`01-marca/tipografia.md`). The `.woff2` files are vendored in `src/app/fonts/` (latin subset from `@fontsource/roboto` and `@fontsource/ibm-plex-mono` 5.3.0, SIL OFL 1.1, licenses beside them), so the build never downloads fonts. On 25 Nov 2026 `next/font/google` broke the Vercel build (`Cannot read properties of null (reading '1')` in its Google loader) while the same build passed locally; never move them back to `next/font/google`. A new weight means copying its file from `@fontsource` and adding it to `fonts.ts`. Every weight listed in `fonts.ts` is preloaded on every page, so only list weights the site uses: since 28 Nov 2026 Plex Mono loads 400 and 500 (nothing set it bolder; the 700 file stays vendored, unused). Roboto loads 400, 500, 700 and 900.

## Branch flow

**Always work on `beta` first, then promote to `main`.** The `beta` branch maps to a beta deployment environment used for preview/validation; `main` is production.

1. Start every change on `beta`. If `beta` is behind `main`, fast-forward it first: `git checkout beta && git merge main --ff-only`.
2. Commit and push to `beta` so the beta deploy picks the changes up.
3. Once the change is validated (build green + beta deploy looks right), promote: `git checkout main && git merge beta --ff-only && git push origin main`. Keep history linear — no merge commits.
4. Return to `beta` so the next iteration starts in the right place.

Non-trivial changes ship as a sequence of small commits (one per logical phase), each pushed to `beta` individually. Commit messages include a `Co-Authored-By` trailer in the project's established style.

**The Node version lives in `package.json` (`"engines": {"node": "24.x"}`), not in the Vercel dashboard.** On 8 Oct 2026 the beta preview failed before building anything with *"Node.js Version 20.x is discontinued"*, even though the dashboard already said 24.x. The `engines` field overrides the dashboard, so a failed deploy email is the first thing to read when a page 404s on beta: check the Vercel notification in Gmail before debugging the code. When Vercel retires a version again, bump `engines` on `beta` and confirm `next build` passes locally on that Node first.

---

## Architecture

**Next.js 15.3.9 App Router** portfolio site for MOLLY YLLOM, a graphic design studio. Deployed on Vercel. Fully bilingual (ES/EN) — site-wide language toggle via `LanguageContext`, CV section has its own `CVLangToggle`.

### Two-layer component pattern
- `src/app/` — Thin Next.js route files. Each `page.tsx` imports and renders from `pageComponents/`.
- `src/pageComponents/` — Full page implementations. Each folder has an `index.ts` barrel export.
- `src/components/` — Shared UI components (`Header`, `Footer`, `AppDrawer`, `PortfolioGrid`, etc.).

### Data files

> **Never import `@/projects` (or `src/projects.tsx`) from a `'use client'` component.** It holds every case with all its copy and story; imported from client code it ships to every page (about 80 KB compressed, measured 28 Nov 2026). Server code slices it in `src/lib/projectSlices.ts` (`allGridItems`, `homeGridItems`, `businessGridItems`, `caseNeighbours`) and passes only what a component renders as props; `projectTitle` lives in `src/lib/projectTitle.ts`. Type-only imports (`import type { Project }`) are fine.

- `src/projects.tsx` — All portfolio projects as static data. Exports `activeProjects` (ordered array) and `projectsBySlug` (lookup map). A title with descriptive words carries a hand-written `titleEn` (brand names stay as they are); every surface reads it through `projectTitle(project, lang)`, and analytics keep the Spanish `title` so the series stays one.
- `src/i18n/translations.ts` — All UI strings for the site-wide ES/EN toggle.
- `src/context/LanguageContext.tsx` — `useLanguage()` hook providing `lang`, `t` (translations), and `toggleLanguage`.
- `src/pageComponents/DownloadsPage/downloadData.ts` — Downloads page data.

### Routes

| Route | Page Component | Notes |
|-------|---------------|-------|
| `/` · `/en` | `HomePage` | Grid via `PortfolioGrid`, capped at `HOME_GRID_LIMIT` (15). `Availability` sits directly under the hero. From the 15 Dec 2026 reveal a slim `LaunchNotice` strip sits above the hero, linking to `/talleres/que-la-ia-sude` |
| `/conoceme` · `/en/conoceme` | `ConocemePage` | Inner-page system (`components/InnerPage`): head on the page colour, six chapters with sticky index. Copy in `t.about`; the path and clients link to their cases. Two photos only (Molly is the designer, not the subject): `molly-conoceme-portada-2025` (SEV_1589 cut 16:9 from the original, a 4:5 window on phones; face and glasses never cut) and `molly-conoceme-cierre-garabatos` (SEV_1589_POST, her doodles over the photo, shown whole). Molly's originals live in `~/Documents/Molly ylloM/Assets/Fotos/2025` and are never edited |
| `/proyectos` · `/en/proyectos` | `ProjectsPage` | `PageHead` on the stone ground (no indigo band), then the grid via `PortfolioGrid`, uncapped |
| `/proyectos/[slug]` · `/en/proyectos/[slug]` | `ProjectPage` | Data from `projectsBySlug` |
| `/blog` · `/en/blog` | `BlogPage` | Listing from `activePosts`, newest first: the latest large with its `coverImage`, then topic filters and the rest as rows with their cover. Inner-page system; the latest entry sits on the head's grid and its title is not repeated beside the cover; covers in the reader's language via `postCover()` (`coverImageEn`, made from Molly's `02-contenido/blog/imagenes/blog-og-fuente-en.html`). Closes with `QuoteBanner` |
| `/blog/[slug]` · `/en/blog/[slug]` | `PostPage` | Data from `postsBySlug`. A reading column on the stone ground with a progress bar; then "Sigue leyendo" (newer and older entry) and `QuoteBanner`, like the cases |
| `/contacto` · `/en/contacto` | `ContactPage` | Inner-page system: the email large with a copy button and Santo Domingo's time, then call, quote and mentorship as rows (the quote row is the quote form's only door), socials as text links. No `QuoteBanner` |
| `/descargas` · `/en/descargas` | `DownloadsPage` | Inner-page system: two groups (the CVs, then templates and checklists), each a two-column gallery. All six share one cover (a pictogram drawn in code on flat indigo, with a mono line, ES and EN files via `imageEn`; source in Molly's `04-portafolio/refresh-conoceme/descargas-opciones/portadas-b.html`). Order and grouping in `GROUPS`, data in `downloadData.ts`. Closes with `QuoteBanner` |
| `/empresas` · `/en/empresas` | `BusinessPage` | Inner-page system: two-line title, intro and email first, then five chapters (offer; product photos, with B-SAFE · Vistas de estudio as proof: the same boot as a phone photo and as the AI studio view, three steps and its own email CTA, added 21 Dec 2026 for the B-SAFE carousel of 16 Jan 2027; cases as a 2-column gallery; process with the payment note; contact). The page for companies commissioning brand + website work. Cold outreach and the email signature point here. No availability block, no resume. Not in the nav |
| `/talleres` · `/en/talleres` | `WorkshopsPage` | The workshops page from the 15 Dec 2026 reveal (it replaced the design course's waitlist, which could not mention AI). Two cards: the design course (live price from `CoursePage`'s `useSalePhase`, links to `/talleres/que-la-ia-sude`) and the general workshop (`GENERAL_COURSE_NAME` in `WorkshopsPage/general.ts`, provisional) with its Kit waitlist form (`KIT_GENERAL_WAITLIST_FORM_ID`, empty until the form exists → disabled "Muy pronto"). Kit redirects back with `?lista=ok` / `?lista=confirmada`, which show a thank-you notice above the cards. Indexed. Not in the nav |
| `/talleres/que-la-ia-sude` · `/en/talleres/que-la-ia-sude` | `CoursePage` | Sales page of the design course «Que la IA sude» (branch `venta-diseno-con-ia`, never pushed before the 15 Dec 2026 reveal: it says the feed was made with AI). Indexed and in the sitemap from that day. Name, Payhip URL (`NEXT_PUBLIC_PAYHIP_COURSE_URL` or the fallback constant), Molly's WhatsApp for paying from the DR by bank transfer, and the dated phases (AST) live in `CoursePage/pricing.ts`: `before` invites to the free Instagram Live of 17 Dec 8 PM; `presale` USD 97 from 17 Dec 8:30 PM to 23 Dec 8 PM; `launch` USD 147 while modules 4 to 8 are still coming out (buyers get instant access to Antes de empezar, module 0 and 0.5 to 3) until the course is complete on 6 Jan 2027 (`COURSE_COMPLETE_AT`, Día de Reyes; Molly, 16 Dec 2026, replacing the 12 Jan opening and the 28 Dec founder bonus); `open` USD 147 with the course complete until 25 Jan 8 PM; `regular` USD 297. No refund guarantee. The phase is computed in the browser; `?fase=before|presale|launch|open|regular` previews each state outside production. ES is the full page; EN is a short version saying the workshop is in Spanish. `/talleres` and the home `LaunchNotice` link here; the link to share is this one. Until 16 Dec 2026 the route was `/talleres/diseno-con-ia`: `next.config.ts` redirects it (308, query kept, ES and EN) because reels, stories and emails already carry it; never remove those redirects. The analytics id `COURSE_SLUG` stays `diseno-con-ia`. Not in the nav |
| `/privacidad` · `/en/privacidad` | `PrivacyPage` | Inner-page head, numbered sections in a reading column. Privacy notice, written by hand in each language inside the component. Linked from the footer's bottom bar. **Whenever a tool that touches visitor data is added or removed (forms, analytics, payments, booking), update both versions and the date in the same commit** |
| `/cv` | `NormieCV` | Brand CV, English |
| `/cv/es` | `NormieCV` | Brand CV, Spanish |
| `/cv/web3` | `Web3CV` | Web3 CV, English |
| `/cv/es/web3` | `Web3CV` | Web3 CV, Spanish |

The Mollyverse nav item is an **external** link (`https://www.mollyverse.art/welcome`) rendered as a small icon in Header / AppDrawer / Footer (`public/img/logo/mollyverse-icon.png`), not as text. The site previously had an internal `/nfts` page; it was removed.

**API routes (student-group bot, 18 Dec 2026).** `/api/telegram` (Telegram webhook), `/api/telegram/setup` (POST: sets the webhook and the bot's texts, reports status, safe to repeat) and `/api/payhip` (Payhip `paid`/`refunded` webhook). Shared code in `src/lib/alumnosBot/`. Env (Production): `TELEGRAM_BOT_TOKEN`, `TELEGRAM_GROUP_ID`, `TELEGRAM_ADMIN_ID`, `PAYHIP_API_KEY`, and `KV_REST_API_*` from Upstash. Webhook URLs use `www.` (the apex redirects and webhooks do not follow redirects). Keep this code on web standards only (`Request`, `Response`, `fetch`, Web Crypto; no `node:*`, `next/server` or `@vercel/*`): Molly plans to move from Vercel to Cloudflare.

### Bilingual routing (`/` = ES, `/en` = EN)

**The URL is the only source of truth for language.** `LanguageProvider` derives `lang` from `usePathname()`; there is no state and no `localStorage`. Metadata is resolved on the server, so a page can only advertise one language, and it must be the one the visitor actually sees. This also means a shared link keeps its language, which a stored preference could never do.

**`<html lang>` comes from the server, through two root layouts** (since 25 Nov 2026). Every Spanish route lives in the route group `src/app/(es)/` (the group adds nothing to the URL) and has `(es)/layout.tsx` as its root layout; `src/app/en/layout.tsx` is the root layout of `/en`. Both render `src/app/RootDocument.tsx` with their `lang` and share its `rootMetadata`. Before this the single root layout shipped `lang="es"` everywhere and a client effect patched it, because a root layout cannot read the pathname without making every page dynamic. Consequences: a **new Spanish route goes under `src/app/(es)/`**, not in `src/app/` directly; the language toggle and the CV back links cross root layouts, so they load the other page in full instead of a view transition; and each root layout carries a `[...missing]` catch-all plus a `not-found.tsx` (Next's own 404) so an unknown URL still renders inside a layout with its fonts and `lang`. `/cv/**` sits in `(es)` and so ships `lang="es"`, as before.

**The two languages address two different readers, but the copy is kept in lockstep.** Spanish is read by Dominican clients who buy design projects; English is read by US recruiters arriving from her CV. In September 2026 both sides moved off "graphic design studio / cotiza tu proyecto" and onto the art director and brand designer positioning, with an availability block under the hero, because the studio framing read as "runs her own business, not open to being hired". Any copy change to one language now ships with its counterpart in the same commit: `Translations` is `typeof translations.es`, so a key added to only one branch fails `tsc`.

The helpers all live in `src/i18n/routes.ts` and every route change goes through them:

| Helper | Use |
|---|---|
| `langFromPathname(path)` | `'en'` if the path is `/en` or under it, else `'es'` |
| `stripLocale(path)` | Drop the `/en` prefix. Used for active-nav comparison in `Header` / `AppDrawer`, whose `navLinks` hold unprefixed hrefs |
| `withLocale(href, lang)` | **Only ever adds.** `TransitionLink` calls it so every internal link inherits the language of the page it sits on |
| `localizePath(path, lang)` | Adds *or* strips. Only the language toggle needs this, so toggling holds the reader on the same page |

Consequences to keep in mind:

- **Adding a page means adding both routes.** A new `src/app/(es)/foo/page.tsx` needs an `src/app/en/foo/page.tsx` beside it, plus its root in `LOCALIZED_ROOTS` in `routes.ts`, or the `/en` nav will link to a 404.
- `/cv/**` is deliberately **not** in `LOCALIZED_ROOTS`. The CVs carry their language in the URL already (`/cv` vs `/cv/es`) and have their own toggle, so prefixing them would point at routes that do not exist. Their back links name the target explicitly (`lang === "es" ? "/" : "/en"`), which `withLocale` leaves alone precisely because it never strips.
- Route segments stay Spanish under `/en` (`/en/proyectos`, not `/en/projects`). The prefix is then a pure string operation, which is what keeps the helpers this small.

### SEO metadata

- **Share images:** every case gets `public/og/<slug>.jpg` (1200 × 630 JPEG) made by `scripts/generate-og-images.js` from its `heroImage` (or the poster of its `heroMedia`), in `prebuild` and committed. The case metadata uses it through `ogImageFor()` in `src/lib/og.ts`, with width and height, and falls back to the hero if the file is missing. After changing a hero, run `npm run og-images` and commit the image.


Per-route metadata lives on the **server-component `page.tsx`** wrappers in `src/app/...` — not on the client `pageComponents/...` implementations:

- Static routes export a `metadata: Metadata` constant, in both languages (`/conoceme` and `/en/conoceme`, and so on).
- Both `/proyectos/[slug]` and `/en/proyectos/[slug]` use `generateMetadata` to derive title + OG image from the project's `heroImage` and first paragraph (`paragraphs[0]` / `paragraphsEn[0]`), and `generateStaticParams` so each project pre-renders as static HTML at build time in both languages.
- **Every route declares `alternates`**: its own `canonical` plus a `languages` map built by `languageAlternates()` in `src/i18n/metadata.ts`. Google only honours an alternate when both URLs point at each other, so the pair share an identical map and differ only in which one they call canonical. The four CV pages build theirs by hand, since they pair with each other rather than with an `/en` twin.
- A route with **no** `alternates` inherits `canonical: "/"` from the root layout and reads to Google as a duplicate of the home page. Never leave a new route without one.
- `metaDescription()` in `src/i18n/metadata.ts` trims a paragraph to a search snippet on a sentence or word boundary. Use it instead of `slice(0, 160)`, which left descriptions ending mid-phrase.
- Descriptions and OG copy are written per language, not machine-translated from the other side.
- Root-level metadata + OG image live in `rootMetadata` in `src/app/RootDocument.tsx`, which both root layouts export.
- `src/app/sitemap.ts` and `src/app/robots.ts` produce `/sitemap.xml` and `/robots.txt` automatically — `sitemap.ts` emits both languages of every static route and every entry in `activeProjects`, each carrying `alternates.languages`, plus the four CV routes.

### Where the CTAs point

The site serves two readers at once: US recruiters hiring a person, and Dominican clients commissioning a project. Both paths converge on `/contacto`, and neither may lose its door.

| CTA | Goes to |
|---|---|
| Hero button (`home.cta`), closing banner (`quoteBanner.cta`), mobile drawer button | `/contacto` |
| Availability block, "Get in touch" (`home.availabilityContactCta`) | `/contacto` |
| Availability block, "Download resume" | `public/downloads/brand/…` |
| Contact page, "Book a call" | Google Calendar booking page, free 30-min call (`BOOKING_CALL_URL` in `src/lib/booking.ts`; Calendly until Nov 2026) |
| Contact page, "Reservar mentoría" | Payhip checkout for the paid 1-h mentorship (`MENTORSHIP_URL`); the private booking link only comes with the purchase, never link it from the site |
| Contact page, "Request a quote" (`contact.quoteUrl`) | The Google quote form |
| `/empresas` hero and closing "Escribir un correo" (`business.emailCta`) | `mailto:` with a prefilled subject |
| `/empresas` "Pedir fotos de producto" (`business.photosCta`) | `mailto:` with its own subject ("Fotos de producto para mi empresa"); tracked as `Email CTA Clicked`, `location: empresas-fotos` |
| `/empresas` "Reservar una llamada" | Google Calendar booking page (`BOOKING_CALL_URL`) |

Until September 2026 the hero and closing CTAs went straight to the Google quote form. Once their labels became "Get in touch" / "Hablemos", that destination contradicted them: a recruiter clicking a neutral CTA landed on a form asking for a project budget. They now point at `/contacto`, which is why **the contact page carries the quote block: it is the quote form's only entry point on the whole site.** Never remove it, and never point a general CTA back at the form directly.

`contact.quoteUrl` is a different form per language and lives in `contact` rather than `quoteBanner` for exactly this reason. There is no second copy of either URL.

### Email capture (Kit)

Email signups go to Kit (kit.com, account hola@mollyyllom.com, free plan). Form ids live in `src/lib/kit.ts`; they are public (Kit prints them in its own embed), so they are not env vars. Each form is a plain HTML `<form>` that posts `email_address` to `https://app.kit.com/forms/<id>/subscriptions`, styled with the site's own classes; there is no Kit script on the site.

- The workshops' waitlist forms let Kit redirect back to `/talleres?lista=…`.
- The free class form ("Clase gratis 17 dic (web)", `KIT_CLASS_FORM_ID`, name + email) sits on `/talleres/que-la-ia-sude` while the phase is `before`; Kit redirects back with `?clase=ok` / `?clase=confirmada`, which swap the form for a notice. Spanish page only (the class is in Spanish). The first name posts as `fields[first_name]`, which `/privacidad` mentions.
- The footer newsletter posts into a hidden iframe (`kit-newsletter-frame`) and shows its thank-you text in place, so the reader never leaves the page.
- Both forms use double opt-in; the confirmation emails were written in Spanish in Kit.
- The free plan has no automated sequences: launch emails are sent as broadcasts.

### Navigation & page transitions
The site uses the native **View Transitions API** for all internal navigation, enabled via `experimental: { viewTransition: true }` in `next.config.ts`. The crossfade keyframes (`cv-fade-out` / `cv-fade-in`, 350ms ease-in-out) live in `src/app/globals.css` and respect `prefers-reduced-motion`.

**Always use `<TransitionLink>` from `@/components/TransitionLink` for internal links** — never plain `<a>` or `next/link` `<Link>`. `TransitionLink` wraps `next/link` and intercepts the click to call `React.startTransition(() => router.push(href))`, which Next.js hooks into the View Transitions API. It correctly delegates modifier-key clicks (cmd/ctrl/shift), `target="_blank"`, and `mailto:` / `tel:` / `http(s)://` URLs to the browser.

`TransitionLink` also **localizes every internal href** through `withLocale()`, so components write plain Spanish paths (`/proyectos`) and get `/en/proyectos` automatically when the reader is in English. Write the unprefixed path; never hand-write `/en/...` unless you specifically mean to pin a link to English regardless of context, the way the CV back links do.

For programmatic navigation from buttons (e.g. the CV toggles in `CVVersionToggle` / `CVLangToggle`), call `React.startTransition(() => router.push(href))` directly — same effect.

External links (booking pages, Payhip, social) stay as plain `<a target="_blank">`.

### Analytics

**RULE — analytics only ever run in production.** Every third-party tracker is keyed off an env var that exists on the Vercel **Production** environment *only*, never on Preview, Development, or local `.env.local`. The absence of the id is the switch, so dev and beta traffic can't pollute the live data. When adding any new tracker, follow the same pattern: read its id from a `NEXT_PUBLIC_*` env var, render/init nothing when it's missing, and set the var on Production only.

| Tracker | Env var | Guard |
|---|---|---|
| Google Analytics | `NEXT_PUBLIC_GA_ID` (`G-Q3TSX67D2J`) | `{gaId && <GoogleAnalytics gaId={gaId} />}` in `src/app/RootDocument.tsx` |
| Amplitude | `NEXT_PUBLIC_AMPLITUDE_API_KEY` | `initAll` skipped in `src/amplitude.ts`; `track()` no-ops via `isAmplitudeEnabled` |
| Apollo website visitor tracker | `NEXT_PUBLIC_APOLLO_APP_ID` | `{apolloAppId && <Script … />}` in `src/app/RootDocument.tsx` |

**Apollo** identifies which *companies* visit the site (B2B visitor de-anonymization), feeding outreach — it is not event analytics. The snippet is embedded with `<Script>` from `next/script` (the standard Next.js mechanism for third-party scripts) using `strategy="beforeInteractive"`, because Apollo requires it to load in the head as early as possible on every page; `next/script` dedupes by `id` so it runs exactly once per page load. Get the snippet from Apollo's MCP `apollo_website_visitor_domain_tracker_install_script` tool rather than hand-assembling it. Note that the script alone does nothing until the domain is registered in Apollo's tracker settings.

Google Analytics uses `<GoogleAnalytics>` from `@next/third-parties/google` — the official Next.js integration. The GA property has a single web stream (`mollyyllom.com`, stream id 8220526592) with Enhanced Measurement on, so page views, scrolls and outbound clicks are captured without extra code.

Vercel Analytics (`<Analytics />`) and Vercel Speed Insights (`<SpeedInsights />`) are **not** gated — they are Vercel-native, report into Vercel's own dashboard rather than GA/Amplitude, and distinguish production from preview there.

**Amplitude** (Analytics + Session Replay) follows [Amplitude's official Next.js installation guide](https://amplitude.com/docs/sdks/frameworks/nextjs-installation-guide) — do not hand-roll an alternative setup:
- `src/amplitude.ts` is the single initialization module (`'use client'`, `@amplitude/unified`, `initAll` guarded by `typeof window !== 'undefined'` so it only ever runs client-side and only once). Since 28 Nov 2026 it **imports the SDK on demand** (`import("@amplitude/unified")`) and only when the key exists: before, the SDK (about 123 KB compressed with Session Replay) was bundled into every page even on beta, where it never runs. Same `initAll` options, so it measures the same things; it exports `amplitudeTrack()` (calls made before the SDK finishes loading wait for it), `isAmplitudeEnabled` and the no-op `<Amplitude />`. Never import `@amplitude/unified` statically anywhere else, or the SDK goes back into every page.
- `<Amplitude />` is rendered in the root layout; the API key comes from `NEXT_PUBLIC_AMPLITUDE_API_KEY`.
- **Production only**, per the rule above. `src/amplitude.ts` neither downloads the SDK nor calls `initAll` when the key is missing, and `track()` in `src/lib/analytics.ts` becomes a no-op (so calls don't pile up waiting for an SDK that never loads). Never add the key to another environment to "test in preview" — verify locally instead, per the debugging recipe below.
- `autocapture: true` covers page views, clicks, form interactions and file downloads, so most tracking needs no code.
- Session Replay runs at `sampleRate: 1`.

#### Named conversion events

Autocapture records every click as a generic `[Amplitude] Element Clicked` identified by CSS selector — which breaks the moment the markup changes. High-intent actions therefore get a **named** event, defined as a typed helper in `src/lib/analytics.ts` and called from the component's `onClick` (or a mount `useEffect` for views).

| Event | Fires when | Properties | Call sites |
|-------|-----------|------------|-----------|
| `Booking CTA Clicked` | Any free-call booking button is clicked (Google Calendar since Nov 2026, Calendly before; name kept so history stays comparable) | `location`, `lang` | `HomePage/components/MediaSection`, `ConocemePage`, `ContactPage`, `BusinessPage` |
| `Mentorship CTA Clicked` | The paid mentorship button opens the Payhip checkout (added Nov 2026) | `location`, `lang` | `ContactPage` |
| `Email CTA Clicked` | The `hola@mollyyllom.com` mailto link is clicked | `location`, `lang` | `ContactPage`, `BusinessPage` |
| `Quote CTA Clicked` | The project quote form is opened, the design-client counterpart to a booking | `location`, `lang` | `ContactPage` |
| `Newsletter Signup Submitted` | The footer newsletter form is submitted to Kit (form `10170155`). Replaced `Newsletter CTA Clicked` in Nov 2026, when the footer stopped linking to a Google Form | `location`, `lang` | `Footer` |
| `Waitlist Signup Submitted` | A workshops waitlist form on /talleres is submitted to Kit. Until the 12 Jan 2027 reveal it was the design course's (events carry no `list`); since then, the general workshop's (`list: 'general'`) | `location`, `lang`, `list` | `WorkshopsPage` (before: `WaitlistPage`) |
| `Class Signup Submitted` | The free class signup form on the course sales page is submitted to Kit (form `10301702`, `KIT_CLASS_FORM_ID`; added Dec 2026). Shown in the hero and the price block while the phase is `before` | `location` (`curso`), `lang`, `classDate` | `CoursePage` |
| `Course Purchase Clicked` | The buy button on a course sales page opens the Payhip checkout (added Nov 2026). `priceUsd` is the public price shown; a waitlist coupon is applied later in Payhip | `location`, `courseSlug`, `priceUsd`, `lang` | `CoursePage` |
| `Asset Downloaded` | A downloadable asset is opened, on `/descargas`, from the home availability block or from the closing of `/conoceme` (the CV) | `assetTitle`, `assetUrl`, `lang` | `DownloadsPage`, `HomePage/components/Availability`, `ConocemePage` |
| `Project Viewed` | A case study page mounts (once per slug; the language toggle does not re-fire it) | `projectSlug`, `projectTitle`, `lang` | `ProjectPage` |
| `Article Viewed` | A blog entry mounts (once per slug; the language toggle does not re-fire it) | `articleSlug`, `articleTitle`, `lang` | `PostPage` |

**RULE — whenever you add, remove, or change a user-facing conversion point, update Amplitude tracking and this table in the same commit.** Concretely:
- A new CTA, download, contact route, external booking link, or funnel step gets a named event via a new helper in `src/lib/analytics.ts` — never a bare `amplitude.track('...')` string literal inline in a component.
- Every event carries `lang` so ES/EN performance stays comparable, and a `location` (or entity id such as `projectSlug`) so the same event fired from different surfaces can be told apart.
- **Event names are permanent.** Renaming one in code splits its history into two series in Amplitude and silently breaks any saved chart or funnel. If a name is genuinely wrong, rename it in the Amplitude UI, not in code.
- Removing a tracked CTA means removing its row from this table too, so the catalogue never drifts from the code.
- Use Title Case for event names and camelCase for property names, matching the table above.

To verify events locally: uncomment `NEXT_PUBLIC_AMPLITUDE_API_KEY` in `.env.local` (tracking is off locally by default), temporarily add `logLevel: amplitude.Types.LogLevel.Debug` to the `analytics` config in `src/amplitude.ts`, restart `npm run dev`, trigger the interaction, and look for `"name": "track"` in the browser console — it logs the event name, properties, and the exact call site. Re-comment the key and revert the `logLevel` line when done; note that events fired this way do land in the live Amplitude project.

---

## Design System

### Inner pages (Nov 2026 refresh)
Conóceme, Blog, Contacto, Descargas, Empresas, Talleres and Privacidad are moving, page by page, onto `src/components/InnerPage` (Molly chose direction A "capítulos" on 29 Nov 2026), the same language as the case pages: the page opens on the stone ground with `PageHead` (mono kicker, big title, one line, image near full bleed below; never an indigo band), long pages read in numbered `Chapter`s inside `Chapters` (sticky index on desktop, a chapter bar on phones, reading progress), lists are hairline rows (`inner.rows` / `inner.row`), never white rounded cards, and each page closes once. The rule since 29 Nov 2026: the content pages (home, `/proyectos`, the cases, the blog index and entries, `/descargas`) end with `QuoteBanner`; the pages that are themselves a call to action (Conóceme, Contacto, Empresas, Talleres) and Privacidad do not. `PageHead` uses the case pages' proportions (7 / 5, title up to 104 px, the same air), so moving from a case to any other page keeps one scale; buttons are 16 px bold, 16 × 32 padding, like the home's. Carousels reuse the case pages' `Carousel` (arrows, mouse drag, swipe, keys). All seven are on it since 29 Nov 2026; the older notes below (indigo hero bands, white cards, alternating dark sections) now describe only the home page.

### Color palette
| Token | Value | Usage |
|-------|-------|-------|
| `bg-indigo-950` | #1e1b4b | Dark backgrounds, hero sections, alternating dark sections |
| `bg-stone-200` | #e7e5e4 | Light backgrounds, alternating light sections |
| `bg-white` | #ffffff | Cards inside light sections |
| `text-violet-400` | accent | Dark section headings, kickers, accents |
| `text-violet-500` | accent | Light section headings, kickers, accents |
| `bg-violet-500` | primary CTA | Buttons, active toggle states |
| `hover:bg-violet-400` | hover | Button hover state |
| `text-slate-300/400` | body text on dark | Paragraphs and secondary text on dark backgrounds |
| `text-indigo-950/70` | body text on light | Paragraphs on light backgrounds |

### Typography
- **H1 (hero):** `text-6xl sm:text-7xl md:text-8xl font-black leading-[0.9] tracking-tight`
- **H2 (section):** `text-4xl sm:text-5xl font-black leading-tight` — always two lines, second line in violet accent
- **Kicker (above h2):** `text-xs font-bold tracking-[0.3em] uppercase` in violet
- **Body:** `text-lg leading-relaxed`
- **Tags/pills:** `text-xs px-3 py-1 rounded-full`
- Font family: Roboto (`font-sans`) + IBM Plex Mono (`font-mono`), see Typography above. Never Arial / Helvetica

### Section pattern
Every section follows: **violet kicker → big two-line h2 → content**. The h2 always has a plain first line and a colored second line:
```jsx
<p className="text-violet-400 text-xs font-bold tracking-[0.3em] uppercase mb-4">Kicker</p>
<h2 className="text-4xl sm:text-5xl font-black leading-tight mb-16">
  First line<br />
  <span className="text-violet-400">Second line</span>
</h2>
```

### Layout
- **Horizontal padding:** `px-6 md:px-16 lg:px-24` (used consistently everywhere)
- **Section vertical padding:** `py-20`
- **Max width (content):** `max-w-4xl mx-auto` for text-heavy sections, `max-w-6xl mx-auto` for grids
- **Alternating sections:** Dark (`bg-indigo-950`) → Light (`bg-stone-200`) → Dark → Light...
- **Cards on light:** `bg-white rounded-2xl border border-stone-200 p-6 md:p-8`
- **Cards on dark:** `border border-stone-200/10 rounded-2xl p-6 md:p-8` with hover `hover:border-violet-500/40`

### Animations (Framer Motion)
Two helpers used throughout:
```ts
// Hero entrance (uses animate, not whileInView)
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] },
})

// Scroll-triggered sections
const fadeUpView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] },
})
```
Hero elements stagger: 0, 0.1, 0.2, 0.25, 0.35. Section items stagger: `i * 0.04` to `i * 0.1`.

### Buttons
- **Primary CTA:** `bg-violet-500 text-stone-200 font-bold px-8 py-4 rounded-full hover:bg-violet-400`
- **Secondary (on dark):** `border border-stone-200/20 text-slate-300 font-semibold px-8 py-4 rounded-full hover:border-violet-400 hover:text-violet-400`
- **Secondary (on light):** `border border-indigo-950/20 text-indigo-950/70 font-semibold px-8 py-4 rounded-full hover:border-violet-500 hover:text-violet-500`

### Image / video protection (ALWAYS apply this)

**Never use plain `<img>`, `<video>`, or Next.js `<Image>` directly for content media.** All visible content images and short looping videos go through `<ProtectedImage>` from `@/components/ProtectedImage`, which wraps `next/image` (or `<video>` for video sources) and blocks drag-and-drop, right-click, and drag-ghost preview.

`ProtectedImage` auto-selects between `fill` and intrinsic mode:

1. If you pass `fill` explicitly → fill mode (parent must be sized; ProtectedImage adds its own `position: relative` wrapper).
2. If you pass explicit `width` + `height` → intrinsic mode.
3. If neither, the `src` is looked up in the build-time manifest at `src/lib/image-dimensions.json` (generated by `npm run image-manifest` and via the `prebuild` hook) → intrinsic mode using those dims.
4. Otherwise → fill mode.

GIFs are auto-passed `unoptimized` so animation is preserved.

**Video sources (.mp4 / .webm / .mov)** — when `src` matches one of these extensions, ProtectedImage renders a `<video autoplay loop muted playsInline>` instead of `<Image>`, inside the same protected wrapper. The `priority` prop switches the video's `preload` from `"metadata"` → `"auto"` so above-the-fold videos start loading immediately. Image-only props (`quality`, `sizes`, `unoptimized`) are silently dropped for the video branch — they don't apply. Video dimensions are populated by `ffprobe` in the manifest script, so the same intrinsic vs fill logic and CLS-free sizing applies to videos.

**Posters.** A video's first frame is what shows until it plays (and on phones in Low Power Mode, where autoplay is off). When that frame is nearly empty (a fade-in, a drop still falling), put a still named `<name>-poster.webp` beside `<name>.mp4`: `ProtectedImage` finds it in the manifest and sets it as `poster`, with no change at the call site. Use a representative frame (the logo assembled, the end of the animation), extracted with `ffmpeg -ss <t> -frames:v 1` and encoded with `sharp` to webp at quality 80, at the video's own size; they come out around 12-15 KB. Videos without one keep their first frame. Since 25 Nov 2026 the Aerosol 2026 case has three: `gota-animada`, `antes-despues` and `familia`.

**When to convert a GIF to MP4:** any animated thumbnail or in-body GIF over ~500 KB should be converted (`ffmpeg -i in.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 23 -preset slower -an out.mp4`; bump `-crf` to 28 with `-preset veryslow` if the result isn't meaningfully smaller). The GIF is deleted, `projects.tsx` is repointed at the `.mp4`, and the manifest is regenerated. Smaller GIFs stay as GIFs.

**Incoming MP4s get re-encoded too.** Source videos handed over for a project are usually export-quality (multiple MB at 3+ Mbps) and go straight into a grid thumbnail, so they get the same treatment: `-movflags +faststart -pix_fmt yuv420p -c:v libx264 -preset veryslow -an`, no audio track since playback is always muted.

Pick `-crf` by **content**, not by file size, and verify before replacing the original:

- **Flat vector art / motion graphics** → `-crf 23` or higher. Large areas of solid color compress hard with no visible loss.
- **Screen recordings of a UI** → `-crf 20`. Small text is the first thing to go, and it turns to mush well before the artifacts are obvious in a moving preview. Burn & Claim's `16.mp4` went 3.4 MB → 616 KB at crf 20 with no visible loss; the same clip at crf 28 was 356 KB but blurred the body copy in the UI cards.

To verify, extract the same frame from both and compare a 1:1 crop of the smallest text, not the scaled-down whole frame: `ffmpeg -ss 4 -i in.mp4 -frames:v 1 -vf "crop=900:200:300:620" out.png`. Scrubbing the video or eyeballing the full frame will not reveal the degradation. Back the original up outside the repo before overwriting.

### Optimizing a delivered asset folder (ALWAYS do this on intake)

Handed-over folders arrive at export quality. Ciudad Fiel shipped at 27 MB, Aerosol at 5.9 MB and Burn & Claim at 8.1 MB; all three came down to under 3 MB with no visible loss. Do this **before** the first commit of a project, not as a later cleanup.

**Static images** → downscale to a **3840px long edge** and re-encode **webp at quality 82**. Sources arrive at 7000-11500px, which is pure waste: `deviceSizes` in `next.config.ts` tops out at 5120, and 3840 is already past what any real viewport requests. Use `sharp` (already in `node_modules` as a Next.js dependency, so no install) with `{ quality: 82, effort: 6, smartSubsample: true }`. Keep the re-encode only when it actually wins; flat vector art occasionally comes out *larger*, so compare against the original and skip those. Verify on the highest-entropy asset in the folder, typically a photographic mockup with fine grain, by comparing a 1:1 crop against the source. Quality 82 was indistinguishable on a leather-emboss photo.

**Animated assets** → h264, same crf rules as above.

Two traps, both of which silently destroy work:

- **Some delivered `.webp` files are animated, and nothing warns you.** Seven of them were in Aerosol and Burn & Claim. `sharp` flattens them to frame 1 unless opened with `{ animated: true }`, so a batch re-encode will quietly turn a 90-frame loop into a still. Always check `metadata().pages > 1` first and branch. Note this is not only a size problem: Next.js detects animated sources and serves them **unoptimized**, so the raw file goes over the wire at full weight, up to 4.8 MB for one in-body frame. Converting them to MP4 is the fix, and it is worth doing well below the ~500 KB GIF threshold.
- **`ffmpeg` cannot decode animated webp at all** (`ffprobe` reports "image data not found", which reads like a corrupt file). Extract the frames with `sharp` first, which decodes an animated webp into one tall strip of `pages` frames to slice with `.extract()`, write them as numbered PNGs, then feed `ffmpeg` an image sequence at `1000 / avg(metadata().delay)` fps.

After converting, delete the source file, repoint `projects.tsx`, regenerate the manifest, and confirm the first frame of each new MP4 has real content, since it doubles as the poster; if it doesn't, add a `-poster.webp` (see "Posters" above).

**Videos never play in the Claude-in-Chrome tab.** `readyState` stays 0 with no error, on localhost *and* on the live production site, for files known to work in real browsers. Do not debug this; confirm the encode with `ffmpeg` instead and ask Molly to eyeball the beta deploy.

**Quality convention:** `quality={90}` is opted into per call site for every visible content image (hero/body images on `/proyectos/[slug]`, both Molly portraits, PortfolioGrid thumbs, Downloads thumbs, both CV profile photos). Decorative/UI images use the default 75. `next.config.ts` allows both via `qualities: [75, 90]`; only those two values are valid.

```tsx
// Fill mode — parent is sized, image fills it
<figure className="w-full md:w-1/2 h-56 md:h-auto overflow-hidden">
  <ProtectedImage
    src="/img/molly/molly1.webp"
    alt="Molly Yllom"
    fill
    sizes="(min-width: 768px) 50vw, 100vw"
    className="object-cover"
  />
</figure>

// Intrinsic via manifest — works for any image in /public/img/
// (no width/height props needed; dims resolved at build time)
<div className="w-full overflow-hidden">
  <ProtectedImage
    src={image}
    alt={...}
    sizes="100vw"
    className="w-full h-auto"
  />
</div>

// Round avatar — fill mode with wrapperClassName carrying size/shape/border
<ProtectedImage
  wrapperClassName="w-64 h-64 rounded-full overflow-hidden border-2 border-violet-500/50"
  src="/img/photo.jpg"
  alt="..."
  fill
  sizes="256px"
  className="object-cover"
  priority
/>
```

Always pass a `sizes` prop on fill-mode images so next/image can pick the right srcset variant. For intrinsic-mode images that span the viewport, pass `sizes="100vw"`.

`priority` should be set only on the LCP image of a page (typically the hero).

The image-dimensions manifest is regenerated automatically before every build (via the `prebuild` npm script) and can be run manually with `npm run image-manifest` whenever you add new assets to `public/img/`.

Logo images in the `<Header>` and `<Footer>` are exempt from protection (they are decorative/brand assets served publicly anyway) — they use `next/image` directly with explicit `width`/`height`.

---

### Toggle pills (Brand/Web3, EN/ES)
```jsx
<div className="inline-flex items-center rounded-full border p-1 gap-1 border-stone-200/20">
  <button className="px-5 py-2 rounded-full text-xs font-bold tracking-[0.15em] uppercase
    bg-violet-500 text-stone-200 cursor-pointer">Active</button>
  <button className="px-5 py-2 rounded-full text-xs font-bold tracking-[0.15em] uppercase
    text-slate-400 hover:text-stone-200 cursor-pointer">Inactive</button>
</div>
```
Toggles use `<button>` (not `<Link>`) with `React.startTransition(() => router.push(href))` for View Transitions integration. Use `variant="light"` prop on `CVVersionToggle` / `CVLangToggle` when placed on a `bg-stone-200` background — switches border and inactive text to dark-on-light variants.

---

## CV Section (`src/cv/`)

Self-contained namespace. All CV code lives under `src/cv/` with `@/cv/` import paths.

### Structure
```
src/cv/
  components/          # Shared CV UI (CVVersionToggle, CVLangToggle)
  data/
    constants.ts       # BASE_URL, URLS (Aerosol, BurnAndClaim, etc.)
    resumeData/
      common/          # education.ts, education.es.ts, skills.ts
      web2/            # Brand CV data (EN + ES)
      web3/            # Web3 CV data (EN + ES)
  icons/               # MdiLinkedin, MdiX, MdiGithub, MdiNinjaStar
  pageComponents/
    normie/NormieCV.tsx   # Brand CV component
    web3/Web3CV.tsx       # Web3 CV component
  types.ts
  utils/experience.ts
```

### CV design decisions
- **No site Header/Footer** on CV pages — CVs are standalone documents. A discreet `← mollyyllom.com` link sits inside the hero section (top-left), aligned with content padding.
- **Brand CV** (`/cv`, `/cv/es`): alternating dark/light sections matching the main site pattern.
- **Web3 CV** (`/cv/web3`, `/cv/es/web3`): fully dark (`bg-indigo-950` throughout), violet accents, darker atmosphere.
- **Page transition:** Uses the same site-wide View Transitions setup (see "Navigation & page transitions" above). The CV's `← mollyyllom.com` back link uses `<TransitionLink>`; `CVVersionToggle` / `CVLangToggle` use `<button>` + `React.startTransition(() => router.push(href))` because they need the active-state styling on a button.
- **Language toggle** (`CVLangToggle`) and **version toggle** (`CVVersionToggle`) are cross-aware: switching language keeps the current mode, switching mode keeps the current language.
- **Skills stay in English** in both language versions — standard for design/tech CVs.
- **Profile photos:** `molly_pfp.jpg` (brand), `molly_pfp_web3.jpg` (web3) — both in `public/img/molly/`. Size: `w-64 h-64 md:w-80 md:h-80`, circular with violet glow shadow.
- **Social links** (LinkedIn, X) — icon-only, no text labels.
- **Downloadable PDFs:** `CVResumeDownload` sits beside the toggles on all four CV pages and follows the active version, serving `public/downloads/brand/` on `/cv` and `/cv/es` and `public/downloads/web3/` on the web3 pair.

#### The résumé PDFs

Two files, both named **exactly** `Cinthya-Paulino-Resume.pdf`:

| Path | Served from |
|---|---|
| `public/downloads/brand/Cinthya-Paulino-Resume.pdf` | `/cv`, `/cv/es`, the home availability block, `/descargas` |
| `public/downloads/web3/Cinthya-Paulino-Resume.pdf` | `/cv/web3`, `/cv/es/web3` |

The variant lives in the **folder name, never in the filename**, on purpose: the filename is what a recruiter sees in their downloads folder, and it must not advertise that other versions exist. Never rename either file, and never add a suffix, a date, a version, or the word ATS. Both URLs are exported from `src/lib/resume.ts`; nothing hard-codes the path.

Both PDFs are in English. There is no Spanish translation yet, so `/cv/es` deliberately serves the English file.

`.gitignore` has a blanket `*.pdf`, with a `!public/downloads/**/*.pdf` exception directly under it. Without that exception the PDFs are never committed and every download 404s on the deploy, while working perfectly in local dev.

### BRAND is not a reordering of WEB3

The BRAND CV (`/cv`, `/cv/es`) and the WEB3 CV (`/cv/web3`, `/cv/es/web3`) describe the same work in different vocabulary. That divergence is the point of the toggle: if both pages name Solana six times, the toggle does nothing.

**The downloadable PDF is the source of truth for BRAND's wording.** The two are one click apart now that `CVResumeDownload` sits on the page, so a recruiter can hold them side by side. Where they disagree, the page is wrong. The PDF says "a digital products company", "a transactional web application", "a consumer web platform", "Mollyverse, Independent Product Venture"; BRAND was audited to match in September 2026.

Nothing is hidden: WEB3 still carries the full crypto record, which is its job. When editing, keep the two data sets apart, and note which files are shared:

| File | Feeds |
|---|---|
| `web2/experience.tsx`, `.es.tsx` | BRAND only |
| `web3/experience.tsx`, `.es.tsx` | WEB3 only |
| `common/skills.ts` | **BRAND only**, despite the folder name. WEB3 has its own copy in `web3/skills.ts` |
| `common/education.ts`, `.es.ts` | Both |

A change meant for one variant that lands in `common/` will silently reach the other. Check before editing.

### CV i18n pattern
Each page component receives `lang: 'en' | 'es'` prop. A `copy` object inside the component holds all UI strings for both languages. Resume data is separate: `web2Resume` / `web2ResumeES`, `web3Resume` / `web3ResumeES`.

### CV content rules (from audits)
- `featureHighlight` must be different from the first bullet point — no duplication.
- Every section h2 uses the two-line violet accent pattern (no exceptions).
- Kicker labels and badge text ("Current"/"Actual") must match the page language.
- Hero photo uses `md:items-start` (not `md:items-center`) to avoid floating when text is taller than photo.
- **The CV here is the same résumé as Molly's LinkedIn, Indeed, and the downloadable PDFs, so keep all of them consistent.** LinkedIn is the source of truth for titles, dates, and the years-of-experience figure. If you change a role, a date, or that number here, update the other surfaces too, and vice versa. Do not add project names, client counts, awards, or launch specifics that go stale, keep it general and verifiable.
- **Aerosol is two roles (a promotion) inside one tenure.** Molly has partnered with Aerosol since early 2024 and became Head of Design in Jan 2026. Both facts have to survive, and neither shape below is optional:
  - Never collapse them into "Head of Design since 2024". That overstates how long she has held the title.
  - Never split them into two sibling `Experience` entries either. Read in 2026, a standalone "Head of Design, 2026 - Present" card says eight months of leadership and buries the two years before it.
  - The shape that holds both is one `Experience` for Aerosol, `2024 - Present`, with the two titles as `stages` (see `ExperienceStage` in `src/cv/types.ts`). The card header carries the company and the full range, each stage carries its own title, dates and bullets, and the card-level `highlights` array stays empty. Both CV components render `stages`; the Web3 CV renders `experience[0]` only, so on that page the stages are the *only* way the 2024 to 2026 work appears at all.
  - This mirrors the PDF résumé, which merged the two stages in August 2026. Mollyverse is a separate current role (Designer & Front-end Developer, 2026 to Present).
- **Do not describe the Aerosol design system as "tiered" or "por niveles".** No such tiered system exists; the claim was audited out of both the CV and `/proyectos/aerosol` in September 2026. The approved wording is a brand system with sub-brand architecture and an organized asset library, so product, marketing and partner teams find what they need without design becoming a bottleneck.
- **Molly is not an illustrator.** Her words: "no soy ilustradora, soy entusiasta de la ilustración." Illustration can appear inside a project's `scope`, but never as a headline label that positions her as one, which is why Dito Dico keeps the default grid label instead of "Ilustración de personaje".
- **The years-of-experience figure is "17+", and it is scattered across the CV *and the main site*.** It has drifted twice: once between a CV page and its own meta description, and once between the CV section (updated to 17+) and the whole rest of the site (left at 20+ for a full release, because that change only touched `src/cv/**` and `src/app/(es)/cv/**`). When the number, the headline role, or the summary changes, update every row below in the same commit and then `grep -rni "20+\|17+\|20 años\|17 años\|20 years\|17 years\|diecisiete\|seventeen\|veinte\|twenty" src/` to confirm nothing is left behind. The spelled-out forms matter: the home hero and both home meta descriptions write the number as a word:

  | Where | What |
  |---|---|
  | `src/cv/pageComponents/{normie/NormieCV,web3/Web3CV}.tsx` | the `copy` object: `heroBio` and `experienceH2b`, EN and ES |
  | `src/app/(es)/cv/page.tsx`, `cv/es`, `cv/web3`, `cv/es/web3` | `metadata.description` on all four |
  | `src/i18n/translations.ts` | `about.bio` *and* `home.subheadline`, EN and ES. The subheadline spells the figure out ("Seventeen years" / "Diecisiete años"), so the numeric grep below will not catch it |
  | `src/app/(es)/page.tsx`, `src/app/en/page.tsx` | `metadata.description` *and* `openGraph.description` on both homes, also spelled out |
  | `src/pageComponents/HomePage/components/MediaSection.tsx` | the `stats` array — the `stat1` value tile |
  | `src/app/(es)/conoceme/page.tsx` | `metadata.description` *and* `openGraph.description` |
  | `src/app/en/conoceme/page.tsx` | the same two, in English. Easy to miss: it is a separate file from the Spanish one |

  Two matches are **not** this figure and must stay at 20: the INDHAUCI paragraphs in `src/projects.tsx` say her parents founded the company more than 20 years ago. `contact.summary` in `cv/data/resumeData/web{2,3}/contact.tsx` derives the number from `calculateYearsOfExperience` (currently 18, since the earliest `start` is 2008) but is not rendered anywhere, so it does not need to agree. LinkedIn, not the arithmetic, is the source of truth for the visible figure.

### Adding/editing CV content
- Job experience (Brand CV): `src/cv/data/resumeData/web2/experience.tsx` (EN) and `experience.es.tsx` (ES)
- Job experience (Web3 CV): `src/cv/data/resumeData/web3/experience.tsx` (EN) and `experience.es.tsx` (ES)
- Selected projects: `contractWork.tsx` / `contractWork.es.tsx`
- Skills: `src/cv/data/resumeData/common/skills.ts` (shared EN), `web3/skills.ts` (web3 reordered)
- Education: `common/education.ts` (EN), `common/education.es.ts` (ES)
- Social/contact: `web2/contact.tsx` and `web3/contact.tsx`
- URLs used in links (Aerosol, Burn & Claim, Mollyverse, etc.): `src/cv/data/constants.ts`
- Hero bio, kicker, section headings, and the years figure: the `copy` object at the top of `pageComponents/normie/NormieCV.tsx` and `pageComponents/web3/Web3CV.tsx`. The Web3 hero bio also names the current Aerosol title, keep it in step with the experience data.
- Page title and SEO description: the `metadata` export in `app/cv/page.tsx`, `app/cv/es/page.tsx`, `app/cv/web3/page.tsx`, and `app/cv/es/web3/page.tsx`. These duplicate the headline role and years figure, so they must be updated alongside the component copy.

---

## Case pages told in chapters (`story`)

Since 27 Nov 2026 a project can carry a `story` (types `CaseStory`, `StoryChapter`, `StoryBlock` in `src/projects.tsx`). `ProjectPage` then renders `src/pageComponents/ProjectPage/story/StoryPage.tsx` instead of the classic layout; a project without `story` keeps the classic page built from `paragraphs` and `images`, untouched. Both end with the same prev/next bar, quote banner and footer. The pilot is B-SAFE · Vistas de estudio; the plan to move the other cases over, case by case, lives in Molly's workspace (`04-portafolio/refresh-paginas-proyecto/03-plan-por-fases.md`).

- **Cover:** `variant: 'over'` puts the title on the image and is only for images with clean room on the left; `'top'` puts title and promise on the page colour with the image below, and is the safe default.
- **Cover media:** `cover.media` can replace `heroImage` with another image or an `.mp4` (a logo animating on a flat ground, so the case opens on the same frame as its grid tile), and `cover.ground` sets the flat colour behind it. Not used by any case yet (proposal from the grid-covers work, pending Molly's approval).
- **Origin:** an optional "Así empezó" block under the cover, only when the work has a real "before": the same subject before and after, side by side at the same size and framing (stacked on phones).
- **Captions** always sit under the image, never on it. Prev/next thumbnails use each case's `heroImage`.
- **Blocks:** `stats` (up to three real figures, never invented), `mosaic` (full page width; the index steps aside while it is on screen), `carousel` and `pairs` (arrows, mouse drag, swipe, trackpad and arrow keys, in `story/Carousel.tsx`; pairs size their columns from each piece's ratio), `compare` (large before/after in `story/Compare.tsx`; both images must be the same frame, aligned, or the line "jumps"; it opens on the before and sweeps once to the after), `details` (real/final pairs of the same size), `wall` (many pieces, columns per desktop and phone, optional ratio, `contain` on a flat ground, optional full width) and `palette` (swatches with their codes).
- **Widths and rhythm:** most blocks take `width: 'column' | 'wide' | 'bleed'` (`image` also `solo`). Wide and bleed blocks run under the chapter index, which steps aside while they are on screen. Rules for every case: at least one wide or bleed block per chapter, never two carousels in a row, a bleed moment every two or three chapters, and big carousels (`large`) instead of thumbnail strips. Every video in a story needs a `-poster.webp` (development warns when it is missing).
- **Nothing is enlarged:** loose images never render wider than half their pixel width (sharp on 2× screens); small pieces stay small instead of stretching.
- **The last chapter is built automatically** from `shipped`, `outcome` and `credits`.
- **Pieces, not panels.** Story pages use loose pieces (`public/img/projects/<slug>/piezas/`) with no background, margins or text baked in: the page supplies the colour (#e7e5e4) and the air. Commit their `img-r` variants with them.
- Colours are the site's only (stone-200, indigo-950, violet-500). Roboto for reading; IBM Plex Mono only for small labels, never for captions or body.
- Copy is written by hand in each language; every `Bilingual` needs both.

## Adding a New Project

1. Place images (and any animated MP4 thumbnails) in `public/img/projects/[slug]/`. **Folder names are kebab-case ASCII only.** No `&`, spaces, or accents: those characters survive the filesystem but break in URL paths and in the `next/image` query string, and they make the manifest keys awkward to grep. `Burn & Claim` lives in `public/img/projects/burn-claim/`.
2. **Optimize the folder before anything else** — see "Optimizing a delivered asset folder" above. Assets arrive at export quality and routinely shrink by 90%. Doing it now avoids committing the heavy versions into git history, where they stay forever.
3. Define a `Project` object in `src/projects.tsx` with `slug`, `title`, `portfolioImage`, `heroImage`, `paragraphs`, `paragraphsEn`, `images`.
   - `portfolioImage` is shown in the PortfolioGrid (square thumb, fill mode, animated MP4 or static image both work).
   - `heroImage` is shown full-bleed at `h-[50vh] md:h-[70vh]` with `object-cover` — pick a high-resolution mockup (≥3840px wide ideal, ≥2400px minimum). Thin "logo usage sheet" images (~625px tall) will pixelate as heroes; use a real product mockup instead.
   - `heroImage` should not also appear in `images[]` (would render the same asset twice on the page).
   - **Mind the hero crop.** The hero is cropped to roughly 1.6:1 by `object-cover`, so a very wide image (3:1 key art) loses about half its width and a square one loses its top and bottom. Anything with text near the edges gets guillotined. A near-full-bleed image with a single centered subject crops gracefully at any viewport; prefer that over the "best" image when the best one has typography in it.
4. Add it to the **top** of `activeProjects` — see ordering below.
5. The `prebuild` hook will pick up the new media on the next `npm run build`. To get the image-dimensions manifest updated immediately (e.g. for `npm run dev`), run `npm run image-manifest`.

`/proyectos/[slug]` uses `generateStaticParams`, so the new project will get its own pre-rendered HTML page automatically. Sitemap entries are also generated automatically from `activeProjects`.

### Ordering and the 15-project home grid

`activeProjects` is ordered **newest first**, give or take a place for the mixing rule below. New work goes at index 0, and that single edit drives every surface: `/proyectos`, the `NN / NN` counter, the prev/next footer links, and the sitemap. The home grid has its own list, `homeProjects`.

The two grids differ only in length, and both render from the same `<PortfolioGrid>`:

| Surface | Renders | Behavior |
|---|---|---|
| `/` (home) | `<PortfolioGrid limit={HOME_GRID_LIMIT} />` | Always exactly 15 tiles. A new project enters at the top and the oldest one drops off the bottom. |
| `/proyectos` | `<PortfolioGrid showHeader={false} />` | No limit. Grows forever, nothing is ever displaced. |

Each tile's kicker comes from the project's optional `gridLabel` / `gridLabelEn`, falling back to `portfolio.brandingLabel` ("Branding · Identidad"). Those labels are **derived from that project's own `scope` / `scopeEn`**, taking the two most representative entries written exactly as they appear there. Never invent a label, and leave the field out when the scope really is only branding. Two projects deliberately keep the default despite a broader scope: Dito Dico, because an illustration label positions Molly as an illustrator, and Dinerology, because it won a Bronze Effie (Dominican Republic, 2023) and a "YouTube assets" label sells it as loose social pieces.

#### How the grid looks and moves (since 27 Nov 2026)

`PortfolioGrid` lays the tiles out as **rows of two large tiles and rows of three** (home: 2 · 3 · 2 · 3 · 2; `/proyectos`: 2 · 3 · 3, repeating), with gutters, and the **label, title and year under each cover**, never over it. On phones the home is one column; `/proyectos` keeps the large tiles full width and the small ones two across. Its styles are the `pg-*` classes in `globals.css`.

- **Only what is on screen loads and plays.** The grid passes `lazyVideo` to `ProtectedImage`: a video cover with a poster gets `preload="none"`, starts when it is on screen and pauses when it leaves. Until then the poster shows as a normal lazy image under the video (sized `img-r` variants, so a phone on a slow connection gets a 20-60 KB still long before the video). Opening `/proyectos` used to download every cover (28.5 MB); now it downloads the two in view. **So every video `portfolioImage` needs its `<name>-poster.webp`** (see "Posters"): without one the tile falls back to the old behaviour and downloads on load.
- **Focus mode is hover only.** While the mouse is on a tile, the others take an indigo tint (`#3a3399`, multiply, so each logo keeps its contrast) and their titles step back. Nothing is tinted at rest, and touch screens never get it. Molly asked for exactly this; do not add a scroll-driven focus on phones.
- **No cover may ever look empty.** Every video cover opens and closes on its finished piece and its first frame is its poster. A source animation that starts from nothing (a logo that draws itself) gets a cover of its own, `<name>-portada.mp4`: the same frames rotated to start on the finished logo, with any empty stretch cut to a blink (`04-portafolio/grilla-portadas/scripts/loops.py` in Molly's workspace; `vacios.py` there measures all the covers). The case page keeps the original file. On 27 Nov 2026 the 38 covers measured at most 0.17 s of empty ground per loop.
- **Kinds of cover, and the mixing rule.** A logo animated on a flat ground (INETXUS, Svelti, Spotlight, RODAI: 2160 px, 60 fps, a loop that opens and closes on the finished logo), a scene or mockup cuts, characters (the NFT collections show only their characters; the mockups stay inside the case), an interface, a photo. **No two covers of the same kind touch** in the rows, and the collections never touch each other or Mollyverse. The orders of `activeProjects` and `homeProjects` already follow this; when a project goes in, look at its neighbours and move it one place if needed.
- The logo animations are HyperFrames projects kept outside the repo, in Molly's workspace (`04-portafolio/grilla-portadas/animaciones/`, built by `scripts/anim.py` from the real logo SVGs: paths are only masked or moved, never redrawn). Molly approved the four on 27 Nov 2026 and her bar is "as if a motion designer made them": a new one follows the same method and is reviewed frame by frame before it goes in.

`HOME_GRID_LIMIT` is exported from `src/projects.tsx`. A project that scrolls off the home grid is **not** removed: it keeps its `/proyectos` tile, its case study page, and its sitemap entry. Nothing needs deleting when the list grows, so never trim `activeProjects` to keep the home page at 15.

---

## The blog (`/blog`)

The blog is a **channel, not a decoration.** 45 application forms produced 13 rejections, 0
interviews and not one sentence about her work; every human reply in the search came from a person
with a name. Those people go cold because she has nothing to send them that is not a request. **A
follow-up asks, an article gives**, and an article renews that reason every month.

**Her site is the original and LinkedIn is the megaphone.** She writes the long version here, posts
a short version on LinkedIn by hand, and links back. Never the other way round:

- 🚨 **Never open, fetch, or drive a browser on linkedin.com.** She does every LinkedIn action
  herself. Automated access risks her account, which would cost her the profile, her network and her
  best hiring channel at once. This rule predates the blog and the blog does not soften it.
- Syncing posts in is not possible anyway: `r_member_social` is restricted to approved users,
  LinkedIn killed RSS years ago, and every third-party widget works by scraping.
- Google indexes her site. LinkedIn posts are invisible to Google and die in the feed in 48 hours.

### The data

`src/posts.tsx` mirrors `src/projects.tsx`: a `Post[]`, plus `activePosts` and `postsBySlug`.

- **Both languages are required fields, not optional ones.** `tsc` fails on an entry that exists
  only in Spanish, which is the same lockstep rule `Translations` enforces on the UI strings.
- **Each version is written, never machine translated.** Her voice in Spanish is not her voice in
  English, and a reflective piece run through a translator loses exactly the human note the blog was
  added for. This is the one place where "just translate it" is the wrong move.
- **Ordering is automatic.** `activePosts` sorts by `date` descending, so a new entry can be appended
  anywhere in the array. That one field drives the listing, the prev/next links and the sitemap.
- `formatPostDate` parses and formats in UTC so the server and the browser agree, and
  `readingMinutes` derives the reading time at 200 wpm. Neither is stored on the entry.

### Adding an entry

1. Append a `Post` to `posts` in `src/posts.tsx`. `slug`, `date`, `title`/`titleEn`,
   `excerpt`/`excerptEn` and `paragraphs`/`paragraphsEn` are required; `topic`/`topicEn`,
   `linkedinUrl` and `coverImage` are optional.
2. `excerpt` feeds both the listing card and the meta description, so write it as a standalone
   sentence or two. It goes through `metaDescription()`, never a raw slice.
3. Nothing else needs touching. Both routes pre-render it via `generateStaticParams`, and
   `sitemap.ts` emits both languages with the entry's own `date` as `lastModified`.

### The rules she set, and they are what keep it from reading as spam

1. 🚨 **An article never travels with a request attached.** Not even "by the way, I'm still looking".
   If there is something to ask, it goes in another message, in another month.
2. **One entry a month minimum, two maximum.** ⚠️ An abandoned blog is worse than no blog: three
   September entries still sitting there in December tell a recruiter she starts things and drops
   them.
3. **One person per article, not a blast.** The same article sent to four people on the same day is
   a mailing list, and it reads like one.
4. **She posts to LinkedIn by hand, always.**

⚠️ **Do not promote an empty blog to `main`.** The section ships to production with entries in it.
If `activePosts` is empty, the work stays on `beta`.
