"use client";

import Link from "next/link";
import { type ReactNode, useId, useState } from "react";

import { NewBadge } from "@/components/ui/new-badge";

import { cn } from "@/lib/utils";
import { ArrowRight, Search, X } from "lucide-react";

export type FinderItem = { slug: string; title: string; summary: string; isNew: boolean; /** Palavras-chave e nome do grupo, para a busca. */ words: string };

type FeatureFinderProps = { items: FinderItem[]; goals: { label: string; slugs: string[] }[]; /** Os grupos, que somem enquanto há uma busca. */ children: ReactNode };

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Todas as palavras têm de aparecer; quem as tem no nome vem primeiro. */
function search(items: FinderItem[], query: string) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  const inTitle = (item: FinderItem) => words.some((word) => plain(item.title).includes(word));
  return items.filter((item) => words.every((word) => plain(`${item.title} ${item.summary} ${item.words}`).includes(word))).sort((a, b) => Number(inTitle(b)) - Number(inTitle(a)));
}

/** Acha um recurso pelo que a pessoa quer resolver ou por uma palavra. Sem JavaScript, a página mostra todos os grupos. */
export function FeatureFinder({ items, goals, children }: FeatureFinderProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [goal, setGoal] = useState<number>();
  const picked = goal === undefined ? undefined : goals[goal];
  const active = Boolean(picked) || query.trim().length > 0;
  const results = picked ? picked.slugs.flatMap((slug) => items.find((item) => item.slug === slug) ?? []) : search(items, query);

  const clear = () => {
    setQuery("");
    setGoal(undefined);
  };

  return (
    <>
      <search className="block">
        <label htmlFor={id} className="text-lg font-bold">
          O que você quer resolver?
        </label>
        <div className="relative mt-4 max-w-3xl">
          <Search className="pointer-events-none absolute top-1/2 left-6 size-6 -translate-y-1/2 text-flame" aria-hidden />
          <input
            id={id}
            type="text"
            enterKeyHint="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setGoal(undefined);
            }}
            onKeyDown={(event) => event.key === "Escape" && clear()}
            placeholder="fps, temperatura, driver…"
            autoComplete="off"
            className="h-17 w-full rounded-full pr-16 pl-16 text-xl font-semibold glass placeholder:font-normal placeholder:text-muted-foreground"
          />
          {active ? (
            <button
              type="button"
              onClick={clear}
              aria-label="Limpar a busca"
              className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <X className="size-5" aria-hidden />
            </button>
          ) : null}
        </div>
        <div role="group" aria-label="Objetivos" className="mt-5 flex flex-wrap gap-2">
          {goals.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === goal}
              onClick={() => {
                setQuery("");
                setGoal(index === goal ? undefined : index);
              }}
              className={cn(
                "min-h-11 cursor-pointer rounded-full px-4.5 text-[0.9375rem] font-semibold transition-colors",
                index === goal ? "bg-foreground text-background" : "bg-foreground/8 text-foreground/85 hover:bg-foreground/15",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">
          {active ? `${results.length} ${results.length === 1 ? "recurso encontrado" : "recursos encontrados"}` : ""}
        </p>
      </search>

      {active ? (
        <div className="min-h-[60vh] pt-12 pb-24">
          {results.length > 0 ? (
            <ol className="border-b border-border">
              {results.map(({ slug, title, summary, isNew }) => (
                <li key={slug} className="border-t border-border">
                  <Link
                    href={`/recursos/${slug}`}
                    prefetch={false}
                    className="group grid items-center gap-x-10 gap-y-1.5 rounded-lg py-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto]"
                  >
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl type-title transition-colors group-hover:text-flame-core sm:text-3xl">
                      {title}
                      {isNew ? <NewBadge className="tracking-normal" /> : null}
                    </span>
                    <span className="leading-relaxed text-pretty text-muted-foreground">{summary}</span>
                    <ArrowRight className="size-6 text-flame transition-transform duration-200 group-hover:translate-x-1 max-lg:hidden" aria-hidden />
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-lg leading-relaxed text-muted-foreground">
              Nenhum recurso com “{query.trim()}”.{" "}
              <button type="button" onClick={clear} className="min-h-11 cursor-pointer font-semibold text-primary-soft underline underline-offset-4 hover:text-foreground">
                Ver todos
              </button>
            </p>
          )}
        </div>
      ) : null}
      <div hidden={active}>{children}</div>
    </>
  );
}
