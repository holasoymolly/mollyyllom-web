import type { Metadata } from "next";
import { CoursePage } from "@/pageComponents/CoursePage";
import { languageAlternates } from "@/i18n/metadata";

export const metadata: Metadata = {
  title: "Diseño con IA, de logo a campaña | MOLLY YLLOM",
  description:
    "Taller pregrabado para entregar una marca completa, de la estrategia a la campaña, con un flujo de IA que puedes cobrar. Para Claude y Claude Code, en Mac.",
  alternates: {
    canonical: "/talleres/diseno-con-ia",
    languages: languageAlternates("/talleres/diseno-con-ia"),
  },
  // Sin indexar hasta que abra la venta. Quitar el 2 de febrero de 2027 (y
  // entonces añadir la ruta a sitemap.ts).
  robots: { index: false, follow: false },
  openGraph: {
    title: "Diseño con IA, de logo a campaña | MOLLY YLLOM",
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
