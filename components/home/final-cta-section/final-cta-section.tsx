import { FrameCount } from "@/components/burner/frame-count";
import { DownloadLink } from "@/components/home/download-link";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { FlameFloor } from "@/components/ui/flame-floor";

import { LINKS } from "@/lib/links";
import { cn } from "@/lib/utils";

export function FinalCtaSection() {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden border-t border-border pt-24 pb-64 sm:pt-32">
      <FlameFloor />
      <Container className="relative text-center">
        <h2 id="cta-title" className="mx-auto max-w-5xl text-[clamp(2.5rem,8vw,6.25rem)] type-display leading-none">
          Veja os frames do seu jogo
        </h2>
        <FrameCount className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-balance text-muted-foreground" />
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <DownloadLink label="Baixar grátis" className="w-full sm:w-auto" />
          <a href={LINKS.releases} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full sm:w-auto")}>
            Todas as versões
          </a>
        </div>
        <p className="mt-5 text-[0.9375rem] text-muted-foreground">Windows 11 e 10 de 64 bits, em português.</p>
      </Container>
    </section>
  );
}
