import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionTitleProps = {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
};

/** Título de seção: a frase grande diz do que se trata, sem rótulo por cima. */
export function SectionTitle({ id, title, description, className }: SectionTitleProps) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <h2 id={id} className="text-[clamp(2rem,5vw,3.75rem)] type-display text-foreground">
        {title}
      </h2>
      {description ? <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">{description}</p> : null}
    </div>
  );
}
