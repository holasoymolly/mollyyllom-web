import type { Metadata } from "next";
import { CoursePage } from "@/pageComponents/CoursePage";
import { languageAlternates } from "@/i18n/metadata";

export const metadata: Metadata = {
  title: "Que la IA sude, a design course in Spanish | MOLLY YLLOM",
  description:
    "A recorded course, in Spanish, on delivering a full brand from strategy to campaign with an AI workflow you can charge for. For Claude and Claude Code, on Mac.",
  alternates: {
    canonical: "/en/talleres/que-la-ia-sude",
    languages: languageAlternates("/talleres/que-la-ia-sude"),
  },
  // Indexed from the 15 Dec 2026 reveal, when the page goes live; listed in
  // sitemap.ts.
  openGraph: {
    title: "Que la IA sude, a design course in Spanish | MOLLY YLLOM",
    description:
      "Everything on my feed since November, I made by directing AI. This course shows you how. In Spanish.",
    url: "/en/talleres/que-la-ia-sude",
    locale: "en_US",
    alternateLocale: "es_ES",
  },
};

export default function Page() {
  return <CoursePage />;
}
