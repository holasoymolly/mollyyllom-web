import type { Metadata } from "next";
import { WorkshopsPage } from "@/pageComponents/WorkshopsPage";
import { languageAlternates } from "@/i18n/metadata";

export const metadata: Metadata = {
  title: "AI workshops, in Spanish | MOLLY YLLOM",
  description:
    "Recorded workshops, in Spanish, on directing AI. Que la IA sude, a course for designers, and a workshop for people who don't design.",
  alternates: { canonical: "/en/talleres", languages: languageAlternates("/talleres") },
  openGraph: {
    title: "AI workshops, in Spanish | MOLLY YLLOM",
    description: "Learn to direct AI with what I use in my own work. Recorded workshops, in Spanish.",
    url: "/en/talleres",
    locale: "en_US",
    alternateLocale: "es_ES",
  },
};

export default function Page() {
  return <WorkshopsPage />;
}
