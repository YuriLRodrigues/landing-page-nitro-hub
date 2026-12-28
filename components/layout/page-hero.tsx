import type { ReactNode } from "react";

import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Container } from "@/components/ui/container";

import { cn } from "@/lib/utils";

type PageHeroProps = {
  id: string;
  title: string;
  text: ReactNode;
  parents?: { href: string; label: string }[];
  current?: string;
  /** Coluna da direita no desktop (ilustração ou passo a passo). */
  aside?: ReactNode;
  children?: ReactNode;
};

/** Topo das páginas internas: trilha, título grande, texto e, atrás, um pedaço do anel de chamas parado. */
export function PageHero({ id, title, text, parents, current, aside, children }: PageHeroProps) {
  return (
    <section aria-labelledby={id} className="relative -mt-19 overflow-hidden pt-19">
      {aside ? null : (
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute -top-72 right-[calc(50%-66rem)] hidden size-[52rem] xl:block" aria-hidden>
          <circle cx="50" cy="50" r="44.5" fill="none" stroke="var(--primary)" strokeOpacity="0.55" strokeWidth="6" pathLength={180} strokeDasharray="0.3 0.7" />
          <circle cx="50" cy="50" r="42.6" fill="none" stroke="var(--flame)" strokeWidth="2.2" pathLength={180} strokeDasharray="0.42 0.58" />
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--warn)" strokeWidth="7" pathLength={180} strokeDasharray="0.42 179.58" strokeDashoffset={-78} />
        </svg>
      )}
      <Container className={cn("relative grid items-center gap-x-16 gap-y-12 pt-14 pb-16 sm:pt-20 sm:pb-24", aside && "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]")}>
        <div className="min-w-0">
          {parents && current ? (
            <div className="mb-8">
              <Breadcrumb parents={parents} current={current} />
            </div>
          ) : null}
          <h1 id={id} className={cn("text-[clamp(2.35rem,6.4vw,5rem)] type-display max-sm:hyphens-auto", aside ? "lg:text-[clamp(2.75rem,4.9vw,4.4rem)]" : "max-w-3xl")}>
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">{text}</p>
          {children}
        </div>
        {aside}
      </Container>
    </section>
  );
}
