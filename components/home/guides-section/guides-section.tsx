import { GuideRow } from "@/components/guides/guide-row";
import { Container } from "@/components/ui/container";
import { SectionTitle } from "@/components/ui/section-title";

import { GUIDES } from "@/lib/guides";

export function GuidesSection() {
  return (
    <section id="guias" aria-labelledby="guides-title" className="border-t border-border py-20 sm:py-28">
      <Container>
        <SectionTitle
          id="guides-title"
          title="Guias para melhorar o desempenho do PC"
          description="Passo a passo para Windows 11 e 10, do jeito manual e com o NITRO HUB. Só o que de fato ajuda."
        />
        <ul className="mt-12 divide-y divide-border border-y border-border">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <GuideRow guide={guide} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
