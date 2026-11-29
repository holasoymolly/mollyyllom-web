'use client';

import { FC, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { InnerPage, PageHead, reveal, pad, inner } from '@/components/InnerPage';
import { useLanguage } from '@/context/LanguageContext';
import { trackBookingCTAClicked, trackEmailCTAClicked, trackMentorshipCTAClicked, trackQuoteCTAClicked } from '@/lib/analytics';
import { BOOKING_CALL_URL, MENTORSHIP_URL } from '@/lib/booking';
import k from './contact.module.css';

const EMAIL = 'hola@mollyyllom.com';

const socials = [
  { href: 'https://www.linkedin.com/in/mollyyllom', label: 'LinkedIn' },
  { href: 'https://www.instagram.com/holasoymolly', label: 'Instagram' },
  { href: 'https://www.tiktok.com/@soymollyyllom', label: 'TikTok' },
  { href: 'https://x.com/holasoymolly', label: 'X' },
];

export const ContactPage: FC = () => {
  const { lang, t } = useLanguage();
  const c = t.contact;
  const [copied, setCopied] = useState(false);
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

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* no clipboard (old browser, insecure context): the mailto link still works */
    }
  };

  /*
    The three doors. The quote is the quote form's only entry point on the
    whole site (the hero and the closing banner send everyone here): never
    remove it.
  */
  const ways = [
    { label: c.callLabel, text: c.callDescription, cta: c.callButton, href: BOOKING_CALL_URL, track: () => trackBookingCTAClicked('contacto', lang) },
    { label: c.quoteLabel, text: c.quoteDescription, cta: c.quoteButton, href: c.quoteUrl, track: () => trackQuoteCTAClicked('contacto', lang) },
    {
      label: c.mentorshipLabel,
      text: c.mentorshipDescription,
      cta: c.mentorshipButton,
      href: MENTORSHIP_URL,
      track: () => trackMentorshipCTAClicked('contacto', lang),
    },
  ];

  return (
    <div>
      <Header />
      <InnerPage>
        <PageHead kicker={c.label} title={c.title} promise={c.promise} />

        <section className={k.wrap}>
          <motion.div className={k.email} {...reveal}>
            <p className={inner.kicker}>{c.emailLabel}</p>
            <div className={k.emailRow}>
              <a href={`mailto:${EMAIL}`} onClick={() => trackEmailCTAClicked('contacto', lang)} className={k.address}>
                {EMAIL}
              </a>
              <button type="button" onClick={copy} className={`${k.copy} ${copied ? k.copied : ''}`} aria-live="polite">
                {copied ? c.copied : c.copy}
              </button>
            </div>
            <ul className={k.meta}>
              {t.about.meta.map((m) => (
                <li key={m}>{m}</li>
              ))}
              <li>
                <span className={inner.dot} aria-hidden />
                {t.about.clock} · <b>{now}</b>
              </li>
            </ul>
          </motion.div>

          <motion.p className={`${inner.kicker} ${k.waysHead}`} {...reveal}>
            {c.waysLabel}
          </motion.p>
          <ol className={inner.rows}>
            {ways.map((w, i) => (
              <motion.li key={w.label} {...reveal}>
                <a href={w.href} target="_blank" rel="noreferrer noopener" onClick={w.track} className={`${inner.row} ${k.way}`}>
                  <span className={k.num}>{pad(i + 1)}</span>
                  <span className={k.wayTitle}>{w.label}</span>
                  <span className={k.wayText}>{w.text}</span>
                  <span className={k.wayCta}>{w.cta}</span>
                </a>
              </motion.li>
            ))}
          </ol>

          <motion.div className={k.social} {...reveal}>
            <p className={inner.kicker}>{c.socialsLabel}</p>
            <ul>
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                    <span aria-hidden>↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </section>
      </InnerPage>
      <Footer />
    </div>
  );
};
