import { ClosingBurner } from "@/components/burner/closing-burner";
import { FrameCount } from "@/components/burner/frame-count";
import { DownloadLink } from "@/components/home/download-link";

import { LINKS } from "@/lib/links";

export function FinalCtaSection() {
  return (
    <section aria-labelledby="cta-title" className="relative">
      <ClosingBurner>
        <h2 id="cta-title" className="text-[calc(var(--r)*0.2)] type-display leading-[0.95] sm:text-[calc(var(--r)*0.23)]">
          Agora, os frames do seu jogo
        </h2>
        <DownloadLink label="Baixar grátis" className="mt-[calc(var(--r)*0.11)]" />
        <FrameCount className="mt-[calc(var(--r)*0.09)] max-w-[25em] text-[max(0.8125rem,calc(var(--r)*0.042))] leading-relaxed text-balance text-muted-foreground" />
        <a
          href={LINKS.releases}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-flame-core hover:text-foreground"
        >
          Todas as versões
        </a>
      </ClosingBurner>
    </section>
  );
}
