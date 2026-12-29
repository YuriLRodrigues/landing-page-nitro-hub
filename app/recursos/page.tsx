import type { Metadata } from "next";

import { FeatureFinder } from "@/components/features/feature-finder";
import { FeatureGroupSection } from "@/components/features/feature-group";
import { FINDER_GOALS } from "@/components/features/goals";
import { PageCta } from "@/components/layout/page-cta";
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

const ITEMS = FEATURES.map(({ slug, title, summary, isNew = false, keywords, group }) => ({
  slug,
  title,
  summary,
  isNew,
  words: `${keywords.join(" ")} ${GROUPS.find(({ id }) => id === group)?.kicker ?? ""}`,
}));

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
      <section aria-labelledby="features-index-title" className="relative -mt-19 pt-19">
        <Container className="pt-14 sm:pt-20">
          <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
            <h1 id="features-index-title" className="text-[clamp(2.35rem,6.4vw,5rem)] type-display">
              Tudo o que o NITRO HUB faz
            </h1>
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
              {FEATURES.length} recursos num app grátis para Windows 11 e 10, separados pelo que você quer fazer.
            </p>
          </div>
          <div className="mt-12 sm:mt-16">
            <FeatureFinder items={ITEMS} goals={FINDER_GOALS}>
              <nav aria-label="Grupos de recursos" className="mt-12 flex flex-wrap items-center gap-x-7 border-t border-border py-4 sm:mt-16">
                {GROUPS.map((g) => (
                  <a key={g.id} href={`#${g.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg font-semibold transition-colors hover:text-flame-core">
                    {g.kicker}
                    <span className="font-normal text-muted-foreground type-data">{featuresOf(g.id).length}</span>
                  </a>
                ))}
              </nav>
              {GROUPS.map((group) => (
                <FeatureGroupSection key={group.id} group={group} />
              ))}
              <p className="pb-16 text-sm text-muted-foreground sm:pb-24">Desenhos ilustrativos, com valores de exemplo.</p>
            </FeatureFinder>
          </div>
        </Container>
      </section>
      <PageCta title="Tudo isso num app só, de graça" text="Windows 11 e 10, em português, sem anúncios e sem cadastro." />
    </>
  );
}
