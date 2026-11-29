'use client';

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FC, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { trackWaitlistSignupSubmitted } from "@/lib/analytics";
import { KIT_WAITLIST_FORM_ID, kitFormAction } from "@/lib/kit";
import { InnerPage, PageHead, reveal, inner } from "@/components/InnerPage";
import v from "./waitlist.module.css";

export const WaitlistPage: FC = () => {
  const { lang, t } = useLanguage();
  const w = t.waitlist;
  const ready = KIT_WAITLIST_FORM_ID !== '';

  // Kit redirects back here with ?lista=ok after a signup. Read it on the
  // client so the page itself stays static (useSearchParams would force a
  // Suspense boundary for no gain).
  const [status, setStatus] = useState<'form' | 'joined' | 'confirmed'>('form');
  useEffect(() => {
    const lista = new URLSearchParams(window.location.search).get('lista');
    if (lista === 'ok') setStatus('joined');
    if (lista === 'confirmada') setStatus('confirmed');
  }, []);

  return (
    <div>
      <Header />

      <InnerPage>
        <PageHead kicker={w.label} title={w.title} />
        <motion.section className={v.wrap} {...reveal}>
          {status !== 'form' ? (
            <div className={v.done}>
              <h2>{status === 'confirmed' ? w.confirmedTitle : w.thanksTitle}</h2>
              <p>{status === 'confirmed' ? w.confirmedBody : w.thanksBody}</p>
            </div>
          ) : (
            <>
              <p className={v.intro}>{w.intro}</p>
              <p className={v.body}>{w.body}</p>

              <form
                action={ready ? kitFormAction(KIT_WAITLIST_FORM_ID) : undefined}
                method="post"
                onSubmit={(e) => {
                  if (!ready) {
                    e.preventDefault();
                    return;
                  }
                  trackWaitlistSignupSubmitted('talleres', lang);
                }}
                className={v.form}
              >
                <label htmlFor="waitlist-email" className="sr-only">
                  {w.emailLabel}
                </label>
                <input
                  id="waitlist-email"
                  type="email"
                  name="email_address"
                  required
                  autoComplete="email"
                  placeholder={w.emailPlaceholder}
                  disabled={!ready}
                  className={v.input}
                />
                <button type="submit" disabled={!ready} className={`${inner.btn} ${inner.btnSolid} ${v.button}`}>
                  {ready ? w.button : w.soon}
                </button>
              </form>

              <p className={v.fine}>{w.fineprint}</p>
            </>
          )}
        </motion.section>
      </InnerPage>

      <Footer />
    </div>
  );
};
