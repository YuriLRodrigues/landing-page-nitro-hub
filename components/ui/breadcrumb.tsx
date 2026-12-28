import Link from "next/link";

import { ChevronRight } from "lucide-react";

type BreadcrumbProps = {
  /** Páginas acima desta, da mais geral para a mais próxima. */
  parents: { href: string; label: string }[];
  current: string;
};

export function Breadcrumb({ parents, current }: BreadcrumbProps) {
  return (
    <nav aria-label="Trilha de navegação">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
        {parents.map(({ href, label }) => (
          <li key={href} className="flex items-center gap-1.5">
            <Link href={href} className="rounded-sm py-1 underline-offset-4 hover:text-foreground hover:underline">
              {label}
            </Link>
            <ChevronRight className="size-3.5" aria-hidden />
          </li>
        ))}
        <li aria-current="page" className="text-foreground">
          {current}
        </li>
      </ol>
    </nav>
  );
}
