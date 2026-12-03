import type { Metadata } from "next";
import { WorkshopsPage } from "@/pageComponents/WorkshopsPage";
import { languageAlternates } from "@/i18n/metadata";

export const metadata: Metadata = {
  title: "Talleres de IA | MOLLY YLLOM",
  description:
    "Talleres grabados, en español, para aprender a dirigir la IA. Que la IA sude (curso de diseño con IA, de logo a campaña) y un taller para quien no diseña.",
  alternates: { canonical: "/talleres", languages: languageAlternates("/talleres") },
  openGraph: {
    title: "Talleres de IA | MOLLY YLLOM",
    description: "Aprende a dirigir la IA, con lo que uso en mi trabajo. Talleres grabados, en español.",
    url: "/talleres",
    locale: "es_ES",
    alternateLocale: "en_US",
  },
};

export default function Page() {
  return <WorkshopsPage />;
}
