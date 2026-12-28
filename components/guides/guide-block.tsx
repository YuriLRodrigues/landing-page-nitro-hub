import { RichText } from "@/components/ui/rich-text";
import { StepList } from "@/components/ui/step-list";

import type { GuideBlock } from "@/lib/guides";
import { Info } from "lucide-react";

const textClassName = "leading-relaxed text-pretty text-muted-foreground sm:text-[1.0625rem] sm:leading-[1.7]";

/** Um bloco de um guia: parágrafo, lista, passos numerados ou nota em destaque. */
export function GuideBlockView({ block }: { block: GuideBlock }) {
  switch (block.kind) {
    case "p":
      return (
        <p className={textClassName}>
          <RichText text={block.text} />
        </p>
      );
    case "list":
      return (
        <ul className="space-y-2.5">
          {block.items.map((item) => (
            <li key={item} className={`relative pl-5 ${textClassName}`}>
              <span className="absolute top-[0.68em] left-0 size-1.5 rounded-full bg-flame" aria-hidden />
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "steps":
      return <StepList steps={block.items} />;
    case "note":
      return (
        <aside className="flex gap-4 rounded-3xl bg-flame/10 p-5 sm:p-7">
          <Info className="mt-0.5 size-6 shrink-0 text-flame" aria-hidden />
          <div className="min-w-0">
            <p className="text-lg font-bold">{block.title}</p>
            <p className="mt-1.5 leading-relaxed text-pretty text-foreground/80">
              <RichText text={block.text} />
            </p>
          </div>
        </aside>
      );
  }
}
