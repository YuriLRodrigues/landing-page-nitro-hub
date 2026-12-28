import type { Metadata } from "next";

import { GuideRow } from "@/components/guides/guide-row";
import { PageCta } from "@/components/layout/page-cta";
import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";

import { GUIDES } from "@/lib/guides";
import { ogImage } from "@/lib/og-image";
import { getSiteUrl } from "@/lib/site-url";

const TITLE = "Guias para melhorar o desempenho do PC";
const DESCRIPTION = "Guias em português para deixar o Windows 11 e o Windows 10 mais rápidos para jogar, aumentar o FPS e configurar a tela esticada no VALORANT.";

export const metadata: Metadata = {
  title: "Guias: desempenho no Windows 11 e 10, FPS e tela esticada",
  description: DESCRIPTION,
  alternates: { canonical: "/guias" },
  openGraph: { type: "website", locale: "pt_BR", url: "/guias", title: TITLE, description: DESCRIPTION, images: ogImage("/og.png", TITLE) },
};

export default function GuidesIndexPage() {
  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${base}/guias`,
    inLanguage: "pt-BR",
    hasPart: GUIDES.map((guide) => ({ "@type": "Article", headline: guide.title, url: `${base}/guias/${guide.slug}` })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero id="guides-index-title" title={TITLE} text={DESCRIPTION} />
      <Container className="pb-24 sm:pb-32">
        <ul className="divide-y divide-border border-y border-border">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <GuideRow guide={guide} headingLevel="h2" />
            </li>
          ))}
        </ul>
      </Container>
      <PageCta title="Faça tudo isso com um app" text="Os ajustes dos guias, com botão de desfazer. Grátis para Windows 11 e 10." />
    </>
  );
}
