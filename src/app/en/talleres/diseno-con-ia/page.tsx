import type { Metadata } from "next";
import { CoursePage } from "@/pageComponents/CoursePage";
import { languageAlternates } from "@/i18n/metadata";

export const metadata: Metadata = {
  title: "Que la IA sude, a design workshop in Spanish | MOLLY YLLOM",
  description:
    "A recorded workshop, in Spanish, on delivering a full brand from strategy to campaign with an AI workflow you can charge for. For Claude and Claude Code, on Mac.",
  alternates: {
    canonical: "/en/talleres/diseno-con-ia",
    languages: languageAlternates("/talleres/diseno-con-ia"),
  },
  // Indexed from the 15 Dec 2026 reveal, when the page goes live; listed in
  // sitemap.ts.
  openGraph: {
    title: "Que la IA sude, a design workshop in Spanish | MOLLY YLLOM",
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
