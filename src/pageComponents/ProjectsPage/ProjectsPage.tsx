'use client';

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InnerPage, PageHead } from "@/components/InnerPage";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { QuoteBanner } from "@/components/QuoteBanner";
import { FC } from "react";
import { useLanguage } from "@/context/LanguageContext";
import type { GridItem } from "@/lib/projectSlices";

export const ProjectsPage: FC<{ items: GridItem[] }> = ({ items }) => {
  const { t } = useLanguage();

  return (
    <div>
      <Header />

      <InnerPage>
        <PageHead kicker={t.projects.label} title={t.projects.title} promise={t.projects.subtitle} />
      </InnerPage>

      <PortfolioGrid items={items} showHeader={false} />

      <QuoteBanner />
      <Footer />
    </div>
  );
};
