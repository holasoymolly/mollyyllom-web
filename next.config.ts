import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    viewTransition: true,
  },
  // Images are served as static WebP variants pre-rendered at build time
  // (scripts/generate-image-variants.js + src/lib/imageLoader.ts), not by
  // Vercel's optimizer: its Hobby quota ran out on 26 Nov 2026 and phones got
  // 402s. deviceSizes match the variant widths in src/lib/image-variants.json.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/imageLoader.ts",
    deviceSizes: [320, 640, 828, 1200, 1920, 2880],
    qualities: [75, 90],
  },
  // The course page moved from /talleres/diseno-con-ia to /talleres/que-la-ia-sude
  // on 16 Dec 2026. Links already published (reels, stories, LinkedIn, Kit
  // emails) still point at the old one, so it redirects for good (308, query
  // kept: utm_*, ?clase=ok, ?fase=). Never remove these.
  async redirects() {
    return [
      { source: "/talleres/diseno-con-ia", destination: "/talleres/que-la-ia-sude", permanent: true },
      { source: "/talleres/diseno-con-ia/:path*", destination: "/talleres/que-la-ia-sude", permanent: true },
      { source: "/en/talleres/diseno-con-ia", destination: "/en/talleres/que-la-ia-sude", permanent: true },
      { source: "/en/talleres/diseno-con-ia/:path*", destination: "/en/talleres/que-la-ia-sude", permanent: true },
    ];
  },
};

export default nextConfig;
