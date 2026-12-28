import { DownloadLink } from "@/components/home/download-link";
import { Container } from "@/components/ui/container";
import { FlameFloor } from "@/components/ui/flame-floor";

/** Fecho das páginas internas: uma frase e o download, sobre a fileira de chamas. */
export function PageCta({ title, text }: { title: string; text: string }) {
  return (
    <section aria-labelledby="page-cta-title" className="relative overflow-hidden border-t border-border pt-16 pb-52 sm:pt-24">
      <FlameFloor className="h-36" />
      <Container className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div>
          <h2 id="page-cta-title" className="text-[clamp(1.9rem,4.4vw,3.25rem)] type-display">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-balance text-muted-foreground">{text}</p>
        </div>
        <DownloadLink label="Baixar grátis" className="w-full sm:w-auto" />
      </Container>
    </section>
  );
}
