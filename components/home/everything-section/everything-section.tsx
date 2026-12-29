import Link from "next/link";

import { Container } from "@/components/ui/container";

import { FEATURES } from "@/lib/features";
import { ArrowRight } from "lucide-react";

import { GoalTabs } from "./goal-tabs";

/** Tudo o que o app faz, separado pelo que a pessoa quer fazer. Cada recurso tem nome, frase e link sempre à vista. */
export function EverythingSection() {
  return (
    <section id="tudo" aria-labelledby="everything-title" className="relative py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 id="everything-title" className="unveil max-w-[16em] text-[clamp(1.75rem,3.6vw,3rem)] type-display">
            Um app no lugar de vários
          </h2>
          <p className="max-w-md leading-relaxed text-pretty text-foreground/80">
            Em português, ele junta o que normalmente pede vários programas, como Afterburner, CPU-Z, GPU-Z e LatencyMon.
          </p>
        </div>

        <GoalTabs />

        <Link href="/recursos" className="group mt-6 inline-flex min-h-11 items-center gap-2 text-lg font-bold font-stretch-semi-expanded hover:text-flame-core">
          Ver os {FEATURES.length} recursos
          <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
        </Link>
      </Container>
    </section>
  );
}
