import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { FeatureLinks } from "@/components/features/feature-links";
import { GuideRow } from "@/components/guides/guide-row";
import { DownloadLink } from "@/components/home/download-link";
import { BottleneckDemo } from "@/components/home/goals-section/bottleneck-demo";
import { OverlayStudio } from "@/components/home/goals-section/overlay-studio";
import { PageCta } from "@/components/layout/page-cta";
import { PageHero } from "@/components/layout/page-hero";
import { CheckUpMockup } from "@/components/mockups/check-up-mockup";
import { CpuSheetMockup } from "@/components/mockups/cpu-sheet-mockup";
import { GameModeMockup } from "@/components/mockups/game-mode-mockup";
import { OcRiskMockup } from "@/components/mockups/oc-risk-mockup";
import { PhonePanelMockup } from "@/components/mockups/phone-panel-mockup";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { NewBadge } from "@/components/ui/new-badge";
import { RichText } from "@/components/ui/rich-text";
import { StepList } from "@/components/ui/step-list";

import { FEATURES, getFeature } from "@/lib/features";
import { getGuide } from "@/lib/guides";
import { ogImage } from "@/lib/og-image";
import { plainText } from "@/lib/rich-text";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";
import { Info, TriangleAlert } from "lucide-react";

type FeaturePageProps = { params: Promise<{ slug: string }> };

/** Só os recursos de `lib/features.ts`; qualquer outro endereço dá 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return FEATURES.map(({ slug }) => ({ slug }));
}

/** A ilustração só aparece no recurso que ela mostra de verdade; nos outros, o topo traz o passo a passo. */
const MOCKUPS: Record<string, ReactNode> = {
  "modo-jogo": <GameModeMockup />,
  overclock: <OcRiskMockup />,
  "painel-no-celular": <PhonePanelMockup />,
  "fichas-do-hardware": <CpuSheetMockup />,
  "check-up": <CheckUpMockup />,
  "engasgos-e-gargalo": <BottleneckDemo />,
};

export async function generateMetadata({ params }: FeaturePageProps): Promise<Metadata> {
  const feature = getFeature((await params).slug);
  if (!feature) {
    return {};
  }
  const path = `/recursos/${feature.slug}`;
  const description = plainText(feature.summary);
  return {
    title: feature.metaTitle,
    description,
    keywords: feature.keywords,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "pt_BR", url: path, siteName: SITE.name, title: feature.metaTitle, description, images: ogImage(`${path}/og.png`, feature.title) },
    twitter: { card: "summary_large_image", title: feature.metaTitle, description, images: [`${path}/og.png`] },
  };
}

export default async function FeaturePage({ params }: FeaturePageProps) {
  const feature = getFeature((await params).slug);
  if (!feature) {
    notFound();
  }

  const base = getSiteUrl();
  const url = `${base}/recursos/${feature.slug}`;
  const related = FEATURES.filter((f) => f.group === feature.group && f.slug !== feature.slug).slice(0, 3);
  const guide = feature.guide ? getGuide(feature.guide) : undefined;
  const mockup = MOCKUPS[feature.slug];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: feature.metaTitle,
        description: plainText(feature.summary),
        url,
        inLanguage: "pt-BR",
        about: { "@type": "SoftwareApplication", name: SITE.name, url: base, operatingSystem: "Windows 11, Windows 10", applicationCategory: "UtilitiesApplication" },
        keywords: feature.keywords.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: base },
          { "@type": "ListItem", position: 2, name: "Recursos", item: `${base}/recursos` },
          { "@type": "ListItem", position: 3, name: feature.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <PageHero
        id="feature-title"
        parents={[
          { href: "/", label: "Início" },
          { href: "/recursos", label: "Recursos" },
        ]}
        current={feature.title}
        title={feature.title}
        text={<RichText text={feature.intro} />}
        aside={
          mockup ?? (
            <section aria-labelledby="steps-title" className="rounded-3xl glass p-6 sm:rounded-4xl sm:p-9">
              <h2 id="steps-title" className="text-2xl type-title">
                Como usar
              </h2>
              <StepList steps={feature.steps} className="mt-7" />
            </section>
          )
        }
      >
        {feature.isNew ? (
          <p className="mt-6 flex flex-wrap items-center gap-2.5 text-[0.9375rem] text-muted-foreground">
            <NewBadge /> Mudou na versão 0.24
          </p>
        ) : null}
        <div className="mt-8 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:items-center">
          <DownloadLink label="Baixar grátis" className="w-full sm:w-auto" />
          <span className="text-[0.9375rem] text-muted-foreground">Windows 11 e 10, em português</span>
        </div>
      </PageHero>

      <Container className="pb-20 sm:pb-28">
        <section aria-labelledby="highlights-title" className="border-t border-border pt-16 sm:pt-20">
          <h2 id="highlights-title" className="text-[clamp(1.75rem,3.9vw,2.9rem)] type-display">
            O que ele faz
          </h2>
          <dl className="mt-10 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {feature.highlights.map((h) => (
              <div key={h.title} className="border-t border-border py-6">
                <dt className="text-lg font-bold">{h.title}</dt>
                <dd className="mt-2 leading-relaxed text-pretty text-muted-foreground">
                  <RichText text={h.text} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {feature.slug === "overlay-de-fps" ? (
          <section aria-labelledby="studio-title" className="mt-16">
            <h2 id="studio-title" className="mb-6 text-2xl type-title sm:text-3xl">
              Monte o seu
            </h2>
            <OverlayStudio />
          </section>
        ) : null}

        {mockup || feature.note ? (
          <div className={mockup && feature.note ? "mt-16 grid items-start gap-x-16 gap-y-10 lg:grid-cols-2" : "mt-16 max-w-3xl"}>
            {mockup ? (
              <section aria-labelledby="steps-title">
                <h2 id="steps-title" className="text-2xl type-title sm:text-3xl">
                  Como usar
                </h2>
                <StepList steps={feature.steps} className="mt-7" />
              </section>
            ) : null}
            {feature.note ? (
              <aside className={`flex gap-4 rounded-3xl p-6 sm:p-8 ${feature.note.kind === "warn" ? "bg-warn/10" : "bg-flame/10"}`}>
                {feature.note.kind === "warn" ? (
                  <TriangleAlert className="mt-0.5 size-6 shrink-0 text-warn" aria-hidden />
                ) : (
                  <Info className="mt-0.5 size-6 shrink-0 text-flame" aria-hidden />
                )}
                <div className="min-w-0">
                  <p className="text-lg font-bold">{feature.note.title}</p>
                  <p className="mt-1.5 leading-relaxed text-pretty text-foreground/80">
                    <RichText text={feature.note.text} />
                  </p>
                </div>
              </aside>
            ) : null}
          </div>
        ) : null}

        {guide ? (
          <section aria-labelledby="guide-title" className="mt-20">
            <h2 id="guide-title" className="mb-6 text-2xl type-title">
              Guia relacionado
            </h2>
            <div className="border-y border-border">
              <GuideRow guide={guide} />
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section aria-labelledby="related-title" className="mt-16">
            <h2 id="related-title" className="mb-6 text-2xl type-title">
              Veja também
            </h2>
            <FeatureLinks slugs={related.map(({ slug }) => slug)} className="lg:grid-cols-3" />
          </section>
        ) : null}
      </Container>
      <PageCta title="Um app só, de graça" text="Windows 11 e 10, em português, sem anúncios e sem cadastro." />
    </>
  );
}
