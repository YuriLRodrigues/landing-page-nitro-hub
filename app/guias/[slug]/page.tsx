import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GuideBlockView } from "@/components/guides/guide-block";
import { GuideRow } from "@/components/guides/guide-row";
import { PageCta } from "@/components/layout/page-cta";
import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { RichText } from "@/components/ui/rich-text";

import { GUIDES, getGuide } from "@/lib/guides";
import { AUTHOR, LINKS } from "@/lib/links";
import { ogImage } from "@/lib/og-image";
import { plainText } from "@/lib/rich-text";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";

type GuidePageProps = { params: Promise<{ slug: string }> };

/** Só os guias de `lib/guides.ts`; qualquer outro endereço dá 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) {
    return {};
  }
  const path = `/guias/${guide.slug}`;
  return {
    title: guide.metaTitle,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      url: path,
      siteName: SITE.name,
      title: guide.metaTitle,
      description: guide.description,
      publishedTime: guide.published,
      modifiedTime: guide.updated,
      authors: [LINKS.authorGithub],
      images: ogImage(`${path}/og.png`, guide.title),
    },
    twitter: { card: "summary_large_image", title: guide.metaTitle, description: guide.description, images: [`${path}/og.png`] },
  };
}

/** "2026-10-23" → "23/10/2026" (sem depender do idioma do servidor). */
function formatDate(iso: string) {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

export default async function GuidePage({ params }: GuidePageProps) {
  const guide = getGuide((await params).slug);
  if (!guide) {
    notFound();
  }

  const base = getSiteUrl();
  const url = `${base}/guias/${guide.slug}`;
  const others = GUIDES.filter(({ slug }) => slug !== guide.slug);
  const author = { "@type": "Person", name: AUTHOR, url: LINKS.authorGithub };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        inLanguage: "pt-BR",
        datePublished: guide.published,
        dateModified: guide.updated,
        author,
        publisher: author,
        mainEntityOfPage: url,
        image: `${url}/og.png`,
        keywords: guide.keywords.join(", "),
        articleSection: guide.sections.map(({ title }) => title),
        abstract: plainText(guide.intro),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: base },
          { "@type": "ListItem", position: 2, name: "Guias", item: `${base}/guias` },
          { "@type": "ListItem", position: 3, name: guide.shortTitle, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <PageHero
        id="guide-title"
        parents={[
          { href: "/", label: "Início" },
          { href: "/guias", label: "Guias" },
        ]}
        current={guide.shortTitle}
        title={guide.title}
        text={<RichText text={guide.intro} />}
      >
        <p className="mt-6 text-[0.9375rem] text-muted-foreground">
          Atualizado em <time dateTime={guide.updated}>{formatDate(guide.updated)}</time> por{" "}
          <a href={LINKS.authorGithub} target="_blank" rel="noopener noreferrer" className="rounded-sm text-foreground underline underline-offset-4 hover:text-flame-core">
            {AUTHOR}
          </a>
        </p>
      </PageHero>

      <Container className="grid gap-x-16 gap-y-12 border-t border-border pt-12 pb-20 sm:pt-16 sm:pb-28 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-labelledby="toc-title" className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="toc-title" className="font-bold">
            Neste guia
          </h2>
          <ol className="mt-3">
            {guide.sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-sm py-1.5 text-[0.9375rem] leading-snug text-muted-foreground transition-colors hover:text-foreground">
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="max-w-3xl space-y-16">
          {guide.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`} className="text-2xl type-title sm:text-[2rem]">
                {section.title}
              </h2>
              <div className="mt-5 space-y-5">
                {section.blocks.map((block, index) => (
                  <GuideBlockView key={index} block={block} />
                ))}
              </div>
            </section>
          ))}
        </article>
      </Container>

      <Container className="pb-20 sm:pb-28">
        <section aria-labelledby="others-title">
          <h2 id="others-title" className="mb-6 text-2xl type-title">
            Outros guias
          </h2>
          <ul className="divide-y divide-border border-y border-border">
            {others.map((other) => (
              <li key={other.slug}>
                <GuideRow guide={other} />
              </li>
            ))}
          </ul>
        </section>
      </Container>
      <PageCta title="Faça tudo isso com o NITRO HUB" text="Overlay de FPS, Modo jogo e otimizações com botão de desfazer. Grátis para Windows 11 e 10." />
    </>
  );
}
