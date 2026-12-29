import { Fragment, type ReactNode } from "react";

import { DownloadLink } from "@/components/home/download-link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Container } from "@/components/ui/container";
import { NewBadge } from "@/components/ui/new-badge";
import { RichText } from "@/components/ui/rich-text";

import type { Feature } from "@/lib/features";

/** Abertura da página de um recurso: nome e resumo em cima, o recurso funcionando logo embaixo. */
export function FeatureHero({ feature, children }: { feature: Feature; children: ReactNode }) {
  return (
    <section aria-labelledby="feature-title" className="relative -mt-19 pt-19">
      <Container className="pt-10 pb-16 sm:pt-12 sm:pb-24">
        <Breadcrumb
          parents={[
            { href: "/", label: "Início" },
            { href: "/recursos", label: "Recursos" },
          ]}
          current={feature.title}
        />
        <div className="mt-8 grid items-end gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
          <h1 id="feature-title" className="text-[clamp(2.05rem,5.6vw,4.5rem)] type-display hyphens-manual! max-sm:hyphens-auto">
            {/* "Check-up" não se parte no hífen */}
            {feature.title.split(" ").map((word, index) => (
              <Fragment key={index}>
                {index > 0 ? " " : null}
                {word.includes("-") ? <span className="whitespace-nowrap">{word}</span> : word}
              </Fragment>
            ))}
          </h1>
          <div>
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
              <RichText text={feature.intro} />
            </p>
            <div className="mt-6 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
              <DownloadLink label="Baixar grátis" className="w-full sm:w-auto" />
              {feature.isNew ? (
                <span className="flex flex-wrap items-center gap-2.5 text-[0.9375rem] text-muted-foreground">
                  <NewBadge /> Mudou na versão 0.24
                </span>
              ) : (
                <span className="text-[0.9375rem] text-muted-foreground">Windows 11 e 10, em português</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-12 sm:mt-14">{children}</div>
      </Container>
    </section>
  );
}
