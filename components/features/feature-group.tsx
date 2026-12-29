import Link from "next/link";

import { NewBadge } from "@/components/ui/new-badge";

import { type FeatureGroup, featuresOf } from "@/lib/features";
import { cn } from "@/lib/utils";

import { GroupArt } from "./group-art";

/** Um grupo em /recursos: título e mostra lado a lado e, embaixo, os recursos em colunas de texto. */
export function FeatureGroupSection({ group }: { group: FeatureGroup }) {
  const features = featuresOf(group.id);
  return (
    <section id={group.id} aria-labelledby={`${group.id}-h`} className="border-t border-border py-16 sm:py-24">
      <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <h2 id={`${group.id}-h`} className="text-[clamp(1.75rem,3.6vw,3rem)] type-display">
            {group.title}
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">{group.intro}</p>
        </div>
        <GroupArt group={group.id} className="aspect-[4/3] sm:aspect-[2.1]" />
      </div>
      <ul className={cn("mt-10 grid gap-x-10 sm:mt-14 sm:grid-cols-2", features.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
        {features.map(({ slug, title, summary, isNew, Icon }) => (
          <li key={slug}>
            <Link href={`/recursos/${slug}`} prefetch={false} className="group grid h-full grid-cols-[auto_minmax(0,1fr)] gap-x-4 rounded-xl py-4 sm:block sm:py-6">
              <Icon className="mt-0.5 size-6 text-flame transition-transform duration-300 ease-out-expo group-hover:-translate-y-1" strokeWidth={1.75} aria-hidden />
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xl leading-snug font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:text-flame-core group-hover:decoration-flame sm:mt-4">
                {title}
                {isNew ? <NewBadge /> : null}
              </span>
              <span className="col-start-2 mt-1.5 block leading-relaxed text-pretty text-muted-foreground">{summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
