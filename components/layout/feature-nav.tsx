import Link from "next/link";

import { NewBadge } from "@/components/ui/new-badge";

import { featuresOf, GROUPS } from "@/lib/features";
import { cn } from "@/lib/utils";

/**
 * Lista de recursos por grupo, usada nos dois menus do topo. Fica no servidor de propósito: assim os textos de
 * `lib/features` não entram no JavaScript que o navegador baixa.
 */
export function FeatureNav({ className }: { className?: string }) {
  return (
    <div className={cn(className)}>
      {GROUPS.map((group) => (
        <div key={group.id}>
          <p className="px-3 text-sm font-semibold text-foreground">{group.kicker}</p>
          <ul className="mt-1.5">
            {featuresOf(group.id).map(({ slug, title, Icon, isNew }) => (
              <li key={slug}>
                <Link
                  href={`/recursos/${slug}`}
                  prefetch={false}
                  className="flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-[0.9375rem] text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                >
                  <Icon className="size-[1.1rem] shrink-0 text-flame" strokeWidth={1.75} aria-hidden />
                  <span className="min-w-0">{title}</span>
                  {isNew ? <NewBadge className="ml-auto" /> : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
