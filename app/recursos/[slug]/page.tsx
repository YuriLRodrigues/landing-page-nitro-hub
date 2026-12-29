import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FeatureDemo } from "@/components/features/demo";
import { FeatureHero } from "@/components/features/feature-hero";
import { FeatureLinks } from "@/components/features/feature-links";
import { GuideRow } from "@/components/guides/guide-row";
import { PageCta } from "@/components/layout/page-cta";
import { BottleneckDemo } from "@/components/mockups/bottleneck-demo";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { RichText } from "@/components/ui/rich-text";
import { StepList } from "@/components/ui/step-list";

import { FEATURES, getFeature } from "@/lib/features";
import { getGuide } from "@/lib/guides";
import { ogImage } from "@/lib/og-image";
import { plainText } from "@/lib/rich-text";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";
import { Info, TriangleAlert } from "lucide-react";

type FeaturePageProps = { params: Promise<{ slug: string }> };

/** Só os recursos de `lib/features.ts`; qualquer outro endereço dá 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return FEATURES.map(({ slug }) => ({ slug }));
}

const RELATED = 3;

/** Os próximos do mesmo grupo, em roda: assim todo recurso é citado por algum outro. */
function relatedTo(slug: string) {
  const index = FEATURES.findIndex((f) => f.slug === slug);
  const peers = FEATURES.filter((f) => f.group === FEATURES[index]?.group);
  const place = peers.findIndex((f) => f.slug === slug);
  return [...peers.slice(place + 1), ...peers.slice(0, place)].slice(0, RELATED);
}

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
  const related = relatedTo(feature.slug);
  const guide = feature.guide ? getGuide(feature.guide) : undefined;
  const { note } = feature;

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

      <FeatureHero feature={feature}>
        <FeatureDemo slug={feature.slug} />
      </FeatureHero>

      <Container className="pb-20 sm:pb-28">
        <section aria-labelledby="highlights-title" className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]">
          <h2 id="highlights-title" className="text-[clamp(1.75rem,3.6vw,2.75rem)] type-display lg:sticky lg:top-28 lg:self-start">
            O que ele faz
          </h2>
          <dl>
            {feature.highlights.map((h) => (
              <div key={h.title} className="grid gap-x-10 gap-y-1.5 border-t border-border py-5 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:py-6">
                <dt className="text-lg leading-snug font-bold">{h.title}</dt>
                <dd className="leading-relaxed text-pretty text-muted-foreground">
                  <RichText text={h.text} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className={cn("mt-20 sm:mt-28", note && "grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]")}>
          <section aria-labelledby="steps-title">
            <h2 id="steps-title" className="text-[clamp(1.75rem,3.6vw,2.75rem)] type-display">
              Como usar
            </h2>
            <StepList steps={feature.steps} className={cn("mt-9 text-lg", !note && "grid space-y-0 gap-x-12 gap-y-7 lg:grid-cols-3")} />
          </section>
          {note ? (
            <aside className={cn("flex gap-4 rounded-3xl p-6 sm:p-8", note.kind === "warn" ? "bg-warn/10" : "bg-flame/10")}>
              {note.kind === "warn" ? (
                <TriangleAlert className="mt-0.5 size-6 shrink-0 text-warn" aria-hidden />
              ) : (
                <Info className="mt-0.5 size-6 shrink-0 text-flame" aria-hidden />
              )}
              <div className="min-w-0">
                <p className="text-lg font-bold">{note.title}</p>
                <p className="mt-1.5 leading-relaxed text-pretty text-foreground/80">
                  <RichText text={note.text} />
                </p>
              </div>
            </aside>
          ) : null}
        </div>

        {feature.slug === "engasgos-e-gargalo" ? (
          <section aria-labelledby="bottleneck-title" className="mt-20 grid items-center gap-x-16 gap-y-8 sm:mt-28 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2 id="bottleneck-title" className="text-[clamp(1.75rem,3.6vw,2.75rem)] type-display">
                E se o limite for uma peça?
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty text-muted-foreground">
                O detector de gargalo mostra o que segurou o FPS na partida e o que fazer em seguida. Troque a partida de exemplo para ver.
              </p>
            </div>
            <BottleneckDemo />
          </section>
        ) : null}

        {guide ? (
          <section aria-labelledby="guide-title" className="mt-20 sm:mt-28">
            <h2 id="guide-title" className="mb-6 text-2xl type-title">
              Guia relacionado
            </h2>
            <div className="border-y border-border">
              <GuideRow guide={guide} />
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section aria-labelledby="related-title" className="mt-16 sm:mt-20">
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
