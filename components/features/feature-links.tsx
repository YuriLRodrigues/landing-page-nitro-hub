import Link from "next/link";

import { NewBadge } from "@/components/ui/new-badge";

import { getFeature } from "@/lib/features";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

type FeatureLinksProps = {
  slugs: string[];
  /** Linhas maiores, para a página que lista todos. */
  large?: boolean;
  className?: string;
};

/** Recursos em linhas, cada uma levando à página do recurso. No celular, a versão menor mostra só o nome. */
export function FeatureLinks({ slugs, large = false, className }: FeatureLinksProps) {
  return (
    <ul className={cn("grid gap-x-8", className)}>
      {slugs.map((slug) => {
        const feature = getFeature(slug);
        if (!feature) {
          return null;
        }
        const { Icon } = feature;
        return (
          <li key={slug} className={cn("group/item border-t border-border", large && "first:border-t-0")}>
            <Link
              href={`/recursos/${slug}`}
              prefetch={false}
              className={cn("group flex h-full rounded-lg", large ? "gap-5 py-7 group-first/item:pt-0 sm:gap-6" : "gap-4 py-4 sm:py-5")}
            >
              <Icon className={cn("mt-0.5 shrink-0 text-flame", large ? "size-7" : "size-5")} strokeWidth={1.75} aria-hidden />
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "flex flex-wrap items-center gap-x-2.5 gap-y-1 font-bold text-foreground group-hover:text-flame-core",
                    large ? "text-xl sm:text-2xl" : "text-[1.0625rem]",
                  )}
                >
                  {feature.title}
                  {feature.isNew ? <NewBadge /> : null}
                </span>
                <span className={cn("block leading-relaxed text-pretty text-muted-foreground", large ? "mt-2" : "mt-1 text-[0.9375rem] max-sm:hidden")}>{feature.summary}</span>
              </span>
              <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
