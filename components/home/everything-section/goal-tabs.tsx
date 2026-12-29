"use client";

import Link from "next/link";
import { type KeyboardEvent, useRef, useState } from "react";

import { NewBadge } from "@/components/ui/new-badge";

import { GROUPS, featuresOf } from "@/lib/features";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

import styles from "./everything-section.module.css";
import { GOAL_ART } from "./goal-art";
import { GOALS, SHORT } from "./goals";

/**
 * O que a pessoa quer fazer, à esquerda; o que o app tem para isso, à direita. A aba escolhida é da mesma peça que o painel.
 * Os cinco painéis estão sempre no HTML: sem JavaScript as abas somem e eles aparecem um embaixo do outro, com título.
 */
export function GoalTabs() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = GROUPS.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      setActive(next);
      tabs.current[next]?.focus();
    }
  };

  return (
    <div className={styles.frame}>
      <div role="tablist" aria-label="O que você quer fazer" aria-orientation="vertical" onKeyDown={onKeyDown} className={styles.rail}>
        <span className={styles.marker} style={{ transform: `translateY(${active * 100}%)` }} aria-hidden />
        {GROUPS.map(({ id }, index) => (
          <button
            key={id}
            ref={(el) => {
              tabs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`tudo-aba-${id}`}
            aria-controls={`tudo-${id}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            className={styles.tab}
          >
            <span className={styles.tabLabel}>{GOALS[id].label}</span>
            <span className={styles.tabInside}>{GOALS[id].inside}</span>
          </button>
        ))}
      </div>

      <div className={styles.panels}>
        {GROUPS.map(({ id }, index) => {
          const Art = GOAL_ART[id];
          return (
            <div key={id} role="tabpanel" id={`tudo-${id}`} aria-labelledby={`tudo-aba-${id}`} data-active={active === index} className={styles.panel}>
              <h3 className={styles.panelTitle}>{GOALS[id].label}</h3>
              <figure className="flex min-h-0 flex-1 flex-col">
                <div className={styles.stage}>
                  <Art />
                </div>
                <figcaption className="px-5 pt-3 pb-4 text-sm text-muted-foreground sm:px-8">{GOALS[id].caption}</figcaption>
              </figure>
              <ul className="grid gap-x-2 px-2 pb-3 sm:grid-cols-2 sm:px-4 sm:pb-4">
                {featuresOf(id).map(({ slug, title, summary, isNew, Icon }) => (
                  <li key={slug} className="sm:last:odd:col-span-2">
                    <Link
                      href={`/recursos/${slug}`}
                      prefetch={false}
                      className="group flex h-full gap-3.5 rounded-2xl px-3 py-3 transition-colors duration-200 hover:bg-white/6 focus-visible:-outline-offset-2 sm:px-4"
                    >
                      <Icon className="mt-0.5 size-5 shrink-0 text-flame" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-snug font-bold transition-colors duration-200 group-hover:text-flame-core">
                          {title}
                          {isNew ? <NewBadge /> : null}
                        </span>
                        <span className="mt-1 block text-[0.9375rem] leading-snug text-pretty text-muted-foreground">{SHORT[slug] ?? summary}</span>
                      </span>
                      <ArrowRight className={cn("mt-0.5 size-4 shrink-0 text-flame transition-transform duration-200 group-hover:translate-x-1")} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
