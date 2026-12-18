'use client';

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FC } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { InnerPage, PageHead, pad } from "@/components/InnerPage";
import p from "./privacy.module.css";

/**
 * Privacy notice. Written by hand in each language (not translated), in plain
 * words, and kept short. When a tool that touches visitor data is added or
 * removed (forms, analytics, payments, booking), update both versions and the
 * date in the same commit.
 */
type Section = { title: string; body: string[] };
type Copy = { label: string; title: string; updated: string; intro: string; sections: Section[] };

const COPY: Record<'es' | 'en', Copy> = {
  es: {
    label: 'Privacidad',
    title: 'Qué hago con tus datos',
    updated: 'Última actualización: 18 de diciembre de 2026',
    intro:
      'Esta web es mía, Molly Yllom, y la manejo yo desde Santo Domingo, República Dominicana. Aquí te cuento qué datos recojo, para qué y con quién se comparten. Si tienes una pregunta, escríbeme a hola@mollyyllom.com.',
    sections: [
      {
        title: 'Tu correo',
        body: [
          'Si te apuntas al newsletter, a la lista de espera o a una clase gratis, guardo tu correo en Kit, la herramienta que uso para mandar correos (y tu nombre, si te apuntas a una clase). Antes de añadirte te pido que confirmes que el correo es tuyo.',
          'Solo lo uso para escribirte sobre lo que te apuntaste. No lo vendo ni se lo paso a nadie. Todos los correos traen un enlace para salirte, y te sales cuando quieras.',
        ],
      },
      {
        title: 'Si agendas una llamada, una mentoría o compras un curso',
        body: [
          'Las citas se agendan con Google Calendar. Ahí quedan tu nombre, tu correo y lo que me cuentes en el formulario, para poder preparar la sesión.',
          'Las mentorías y los cursos se pagan en Payhip, que cobra a través de PayPal. Yo no veo ni guardo los datos de tu tarjeta.',
          'Si pagas un curso desde República Dominicana por transferencia, me escribes a hola@mollyyllom.com y me mandas el comprobante por correo. Lo uso solo para confirmar el pago y darte acceso.',
          'La comunidad de alumnos está en Telegram. Si entras, yo y los demás alumnos vemos tu nombre, tu usuario y tu foto de perfil. Tu número de teléfono queda oculto si lo configuras así en la privacidad de Telegram.',
          'Para entrar al grupo, el bot del curso te pide el correo con el que compraste y me lo muestra, para que yo confirme la compra. Para eso guardo en Upstash, la base de datos de la web, una huella (un hash) del correo de cada compra, nunca el correo en sí: con la huella no se puede sacar el correo. Tu solicitud y el correo que escribas se borran solos a los siete días.',
        ],
      },
      {
        title: 'Cómo mido las visitas',
        body: [
          'Uso Vercel Analytics, Google Analytics y Amplitude para saber qué páginas se visitan y qué botones se tocan. Con eso decido qué mejorar. Estas herramientas pueden usar cookies o identificadores del navegador. No las uso para mostrarte anuncios personalizados.',
        ],
      },
      {
        title: 'Formularios de Google',
        body: [
          'Algunas descargas y la solicitud de cotización todavía usan Google Forms. Lo que escribas ahí queda en mi cuenta de Google.',
        ],
      },
      {
        title: 'Tus derechos',
        body: [
          'Puedes pedirme en cualquier momento que te diga qué datos tengo tuyos, que los corrija o que los borre. Escríbeme a hola@mollyyllom.com y te respondo.',
        ],
      },
      {
        title: 'Cambios',
        body: ['Si cambio algo de esta página, actualizo la fecha de arriba.'],
      },
    ],
  },
  en: {
    label: 'Privacy',
    title: 'What I do with your data',
    updated: 'Last updated: December 18, 2026',
    intro:
      "This is my website, Molly Yllom, and I run it myself from Santo Domingo, Dominican Republic. Here's what data I collect, why, and who it's shared with. If you have a question, email me at hola@mollyyllom.com.",
    sections: [
      {
        title: 'Your email',
        body: [
          'If you join the newsletter, the waitlist or a free class, your email is stored in Kit, the tool I use to send emails (plus your first name, for a class). Before adding you, I ask you to confirm the address is yours.',
          "I only use it to write to you about what you signed up for. I don't sell it or hand it to anyone. Every email has a link to unsubscribe, and you can leave whenever you want.",
        ],
      },
      {
        title: 'If you book a call or a mentorship, or buy a course',
        body: [
          'Bookings go through Google Calendar. Your name, your email and whatever you tell me in the form are kept there so I can prepare for the session.',
          "Mentorships and courses are paid on Payhip, which charges through PayPal. I never see or store your card details.",
          "If you pay for a course from the Dominican Republic by bank transfer, you email me at hola@mollyyllom.com and send me the receipt by email. I only use it to confirm the payment and give you access.",
          "The student community is on Telegram. If you join, I and the other students can see your name, your username and your profile photo. Your phone number stays hidden if you set it that way in Telegram's privacy settings.",
          "To join the group, the course bot asks for the email you bought with and shows it to me so I can confirm the purchase. For that I keep a one-way fingerprint (a hash) of each purchase's email in Upstash, the website's database, never the address itself. Your request and the email you type are deleted on their own after seven days.",
        ],
      },
      {
        title: 'How I measure visits',
        body: [
          "I use Vercel Analytics, Google Analytics and Amplitude to see which pages people visit and which buttons they click. That's how I decide what to improve. These tools may use cookies or browser identifiers. I don't use them to show you personalized ads.",
        ],
      },
      {
        title: 'Google Forms',
        body: [
          'Some downloads and the quote request still use Google Forms. Whatever you write there is kept in my Google account.',
        ],
      },
      {
        title: 'Your rights',
        body: [
          'You can ask me at any time what data I have about you, or to correct or delete it. Email hola@mollyyllom.com and I will get back to you.',
        ],
      },
      {
        title: 'Changes',
        body: ['If I change anything on this page, I update the date at the top.'],
      },
    ],
  },
};

export const PrivacyPage: FC = () => {
  const { lang } = useLanguage();
  const c = COPY[lang];

  return (
    <div>
      <Header />

      <InnerPage>
        <PageHead kicker={c.label} title={c.title} />
        <section className={p.wrap}>
          <p className={p.updated}>{c.updated}</p>
          <p className={p.intro}>{c.intro}</p>
          {c.sections.map((s, i) => (
            <div key={s.title} className={p.section}>
              <h2>
                <span className={p.num}>{pad(i + 1)}</span>
                {s.title}
              </h2>
              {s.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          ))}
        </section>
      </InnerPage>

      <Footer />
    </div>
  );
};
