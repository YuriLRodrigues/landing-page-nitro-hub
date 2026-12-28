import type { Metadata } from "next";

import { FeatureLinks } from "@/components/features/feature-links";
import { PageCta } from "@/components/layout/page-cta";
import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";

import { FEATURES, featuresOf, GROUPS } from "@/lib/features";
import { ogImage } from "@/lib/og-image";
import { getSiteUrl } from "@/lib/site-url";

const DESCRIPTION = "Todos os recursos do NITRO HUB, o app grátis para Windows 11 e 10: Modo jogo, overlay de FPS, overclock, otimizações, sensores, limpeza, diagnóstico e mais.";

export const metadata: Metadata = {
  title: "Recursos: overlay de FPS, Modo jogo, limpeza e mais",
  description: DESCRIPTION,
  alternates: { canonical: "/recursos" },
  openGraph: { type: "website", locale: "pt_BR", url: "/recursos", title: "Recursos do NITRO HUB", description: DESCRIPTION, images: ogImage("/og.png", "Recursos do NITRO HUB") },
};

export default function FeaturesIndexPage() {
  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Recursos do NITRO HUB",
    description: DESCRIPTION,
    url: `${base}/recursos`,
    inLanguage: "pt-BR",
    hasPart: FEATURES.map((f) => ({ "@type": "WebPage", name: f.title, url: `${base}/recursos/${f.slug}` })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        id="features-index-title"
        title="Tudo o que o NITRO HUB faz"
        text={`${FEATURES.length} recursos num app grátis para Windows 11 e 10, separados pelo que você quer fazer.`}
      >
        <nav aria-label="Grupos de recursos" className="mt-9 flex flex-wrap gap-2.5">
          {GROUPS.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 font-semibold transition-colors hover:border-flame/60 hover:bg-flame/10"
            >
              {g.kicker}
              <span className="font-normal text-muted-foreground type-data">{featuresOf(g.id).length}</span>
            </a>
          ))}
        </nav>
      </PageHero>

      <Container className="pb-24 sm:pb-32">
        {GROUPS.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-h`}
            className="grid gap-x-16 gap-y-10 border-t border-border py-16 sm:py-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)]"
          >
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 id={`${group.id}-h`} className="text-[clamp(1.75rem,3.6vw,2.75rem)] type-display">
                {group.title}
              </h2>
              <p className="mt-5 max-w-lg leading-relaxed text-pretty text-muted-foreground sm:text-lg sm:leading-relaxed">{group.intro}</p>
            </div>
            <FeatureLinks slugs={featuresOf(group.id).map(({ slug }) => slug)} large />
          </section>
        ))}
      </Container>
      <PageCta title="Tudo isso num app só, de graça" text="Windows 11 e 10, em português, sem anúncios e sem cadastro." />
    </>
  );
}
