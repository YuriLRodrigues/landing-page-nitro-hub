import { Container } from "@/components/ui/container";
import { RichText } from "@/components/ui/rich-text";
import { SectionTitle } from "@/components/ui/section-title";

import { Plus } from "lucide-react";

import { FAQ } from "./faq-data";

/** Perguntas com `<details>`: abre e fecha sem JavaScript e funciona com teclado e leitor de tela. */
export function FaqSection() {
  return (
    <section id="duvidas" aria-labelledby="faq-title" className="border-t border-border py-20 sm:py-28">
      <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)]">
        <SectionTitle id="faq-title" title="Antes de instalar" description="O que mais perguntam sobre o NITRO HUB." className="lg:sticky lg:top-28 lg:self-start" />

        <div className="border-b border-border">
          {FAQ.map(({ question, answer }) => (
            <details key={question} className="group border-t border-border">
              <summary className="flex cursor-pointer items-center justify-between gap-5 rounded-lg py-5 text-lg font-bold transition-colors hover:text-flame-core">
                {question}
                <Plus className="size-5 shrink-0 text-flame transition-transform duration-200 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-pretty text-muted-foreground">
                <RichText text={answer} />
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
