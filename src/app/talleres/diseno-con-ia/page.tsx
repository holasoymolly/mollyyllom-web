import type { Metadata } from "next";
import { CoursePage } from "@/pageComponents/CoursePage";
import { languageAlternates } from "@/i18n/metadata";

export const metadata: Metadata = {
  title: "Que la IA sude · Curso de diseño con IA, de logo a campaña | MOLLY YLLOM",
  description:
    "Que la IA sude: curso grabado para entregar una marca completa, de la estrategia a la campaña, con un flujo de IA que puedes cobrar. Para Claude y Claude Code, en Mac. Preventa de fundador en diciembre.",
  alternates: {
    canonical: "/talleres/diseno-con-ia",
    languages: languageAlternates("/talleres/diseno-con-ia"),
  },
  // Se indexa desde la revelación del 15 dic 2026 (plan de preventa de
  // diciembre): la página se publica ese día y está en sitemap.ts.
  openGraph: {
    title: "Que la IA sude · Curso de diseño con IA, de logo a campaña | MOLLY YLLOM",
    description:
      "Todo lo que viste en mi feed desde noviembre lo hice dirigiendo a la IA. Aquí te enseño cómo, pieza por pieza.",
    url: "/talleres/diseno-con-ia",
    locale: "es_ES",
    alternateLocale: "en_US",
  },
};

export default function Page() {
  return <CoursePage />;
}
