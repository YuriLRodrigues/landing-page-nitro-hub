import { RichText } from "@/components/ui/rich-text";

import { cn } from "@/lib/utils";

/** Passos numerados: aqui a ordem importa. */
export function StepList({ steps, className }: { steps: string[]; className?: string }) {
  return (
    <ol className={cn("space-y-5", className)}>
      {steps.map((step, index) => (
        <li key={step} className="flex gap-5">
          <span className="w-7 shrink-0 text-3xl leading-[0.95] font-extrabold text-flame font-stretch-expanded" aria-hidden>
            {index + 1}
          </span>
          <span className="min-w-0 leading-relaxed text-pretty text-muted-foreground">
            <RichText text={step} />
          </span>
        </li>
      ))}
    </ol>
  );
}
