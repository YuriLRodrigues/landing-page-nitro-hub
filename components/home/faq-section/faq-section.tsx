import { Container } from "@/components/ui/container";
import { RichText } from "@/components/ui/rich-text";
import { SectionTitle } from "@/components/ui/section-title";

import { Plus } from "lucide-react";

import { FAQ } from "./faq-data";

/** Perguntas com `<details>`: abre e fecha sem JavaScript e funciona com teclado e leitor de tela. */
export function FaqSection() {
  return (
    <section id="duvidas" aria-labelledby="faq-title" className="relative py-24 sm:py-32">
      <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)]">
        <SectionTitle id="faq-title" title="Antes de instalar" description="O que mais perguntam sobre o NITRO HUB." className="lg:sticky lg:top-28 lg:self-start" />

        <div className="space-y-2">
          {FAQ.map(({ question, answer }) => (
            <details key={question} name="duvidas" className="group fold rounded-2xl bg-card/60 px-5 transition-colors duration-300 open:bg-card hover:bg-card">
              <summary className="flex cursor-pointer items-center justify-between gap-5 rounded-lg py-4.5 text-lg font-bold transition-colors hover:text-flame-core">
                {question}
                <Plus className="size-5 shrink-0 text-flame transition-transform duration-500 ease-out-expo group-open:rotate-[225deg]" aria-hidden />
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
