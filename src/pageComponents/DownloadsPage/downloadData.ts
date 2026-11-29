import { RESUME_PDF_URL } from "@/lib/resume";

export interface DownloadItem {
  image: string;
  /** The English cover, when the cover carries words (the label line under the pictogram). */
  imageEn?: string;
  /**
   * Where the item points. A string is the same target in both languages; the
   * online CV needs one URL per language, since `/cv/**` is outside the `/en`
   * prefix and carries its language in the path instead.
   */
  downloadUrl: string | { es: string; en: string };
  /**
   * `true` leaves the click to the browser: a PDF or an external form. `false`
   * is an internal route and goes through `TransitionLink`.
   */
  external: boolean;
  /** `'view'` opens something to read, `'download'` hands over a file. */
  action?: "download" | "view";
}

/*
 * All six downloads share one cover (option B, chosen by Molly on
 * 29 Nov 2026): a pictogram of the resource drawn in code, centred on flat indigo,
 * with a mono line under it (type in violet, format on the right), one file per
 * language. Source: Documents/Molly ylloM/Claude/04-portafolio/refresh-conoceme/
 * descargas-opciones/portadas-b.html. The two CVs use the same cover (Molly, 29 Nov).
 */
export const downloadData: DownloadItem[] = [
  {
    // The thumbnails preview the document itself, the way the template covers
    // below do. A portrait of Molly told a reader nothing about what the file is.
    image: "/img/downloads/descargas-cv-pdf-es.webp",
    imageEn: "/img/downloads/descargas-cv-pdf-en.webp",
    downloadUrl: RESUME_PDF_URL,
    external: true,
  },
  {
    image: "/img/downloads/descargas-cv-online-es.webp",
    imageEn: "/img/downloads/descargas-cv-online-en.webp",
    downloadUrl: { es: "/cv/es", en: "/cv" },
    external: false,
    action: "view",
  },
  {
    image: "/img/downloads/descargas-presentacion-es.webp",
    imageEn: "/img/downloads/descargas-presentacion-en.webp",
    downloadUrl: "https://forms.gle/7xLe2jeHb2qPKsVR8",
    external: true,
  },
  {
    image: "/img/downloads/descargas-preferencias-es.webp",
    imageEn: "/img/downloads/descargas-preferencias-en.webp",
    downloadUrl: "https://forms.gle/fLKtHgpvFT7YsFLeA",
    external: true,
  },
  {
    image: "/img/downloads/descargas-checklist-logo-es.webp",
    imageEn: "/img/downloads/descargas-checklist-logo-en.webp",
    downloadUrl: "https://forms.gle/oTo2azeJw1Cx1XYg6",
    external: true,
  },
  {
    image: "/img/downloads/descargas-checklist-manual-es.webp",
    imageEn: "/img/downloads/descargas-checklist-manual-en.webp",
    downloadUrl: "https://forms.gle/R2ub4yCdnwsecgL29",
    external: true,
  },
];
