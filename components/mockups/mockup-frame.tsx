import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type MockupFrameProps = {
  /** Caminho da tela no app, como "NITRO HUB › Check-up". */
  title: string;
  /** Descrição em texto do que a ilustração mostra (lida por leitores de tela). */
  caption: string;
  children: ReactNode;
  className?: string;
};

/**
 * Ilustração de uma tela do app feita em HTML/CSS (não é captura de tela).
 * O desenho fica escondido dos leitores de tela; a legenda descreve o que ele mostra.
 */
export function MockupFrame({ title, caption, children, className }: MockupFrameProps) {
  return (
    <figure className={cn("min-w-0", className)}>
      <div className="rounded-3xl glass p-5 shadow-[inset_0_1px_0_rgb(220_225_255/0.09),0_40px_90px_-50px_var(--primary)] sm:rounded-4xl sm:p-7" aria-hidden>
        <p className="mb-6 w-fit rounded-full bg-background/70 px-4 py-2 text-sm font-semibold text-muted-foreground">{title}</p>
        {children}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}
