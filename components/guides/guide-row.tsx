import Link from "next/link";

import type { Guide } from "@/lib/guides";
import { ArrowUpRight } from "lucide-react";

/** Um guia em linha larga: usado na página inicial, no índice /guias e em "Outros guias". */
export function GuideRow({ guide, headingLevel = "h3" }: { guide: Guide; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;

  return (
    <Link href={`/guias/${guide.slug}`} className="group flex items-start gap-6 rounded-lg py-7 sm:py-9">
      <span className="grid min-w-0 flex-1 gap-x-12 gap-y-3 lg:grid-cols-2">
        <Heading className="text-[1.375rem] type-title group-hover:text-flame-core sm:text-3xl">{guide.title}</Heading>
        <span className="block leading-relaxed text-pretty text-muted-foreground">{guide.description}</span>
      </span>
      <ArrowUpRight className="mt-1 size-6 shrink-0 text-flame transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden />
    </Link>
  );
}
