import type { Metadata } from "next";
import { CoursePage } from "@/pageComponents/CoursePage";
import { languageAlternates } from "@/i18n/metadata";

export const metadata: Metadata = {
  title: "Diseño con IA, a design workshop in Spanish | MOLLY YLLOM",
  description:
    "A recorded workshop, in Spanish, on delivering a full brand from strategy to campaign with an AI workflow you can charge for. For Claude and Claude Code, on Mac.",
  alternates: {
    canonical: "/en/talleres/diseno-con-ia",
    languages: languageAlternates("/talleres/diseno-con-ia"),
  },
  // Not indexed until sales open. Remove on 27 January 2027 (and add the
  // route to sitemap.ts then).
  robots: { index: false, follow: false },
  openGraph: {
    title: "Diseño con IA, a design workshop in Spanish | MOLLY YLLOM",
    description:
      "Everything on my feed since November, I made by directing AI. This workshop shows you how. In Spanish.",
    url: "/en/talleres/diseno-con-ia",
    locale: "en_US",
    alternateLocale: "es_ES",
  },
};

export default function Page() {
  return <CoursePage />;
}
