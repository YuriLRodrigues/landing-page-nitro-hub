"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { ArrowRight, ChevronDown } from "lucide-react";

/**
 * "Recursos" na barra do topo: abre um painel com todos os recursos por grupo, cada um levando à sua página.
 * Fecha com Esc (o foco volta ao botão), clicando fora, saindo com Tab ou escolhendo um item. O painel ocupa a largura do
 * cabeçalho e tem fundo sólido: dentro do cabeçalho (que já tem backdrop-filter) um segundo desfoque não enxerga a página.
 */
export function RecursosMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    const closeIfOutside = (e: Event) => {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("focusin", closeIfOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("focusin", closeIfOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[0.9375rem] font-medium transition-colors hover:bg-foreground/[0.07] hover:text-foreground",
          open ? "bg-foreground/[0.07] text-foreground" : "text-muted-foreground",
        )}
      >
        Recursos
        <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>

      <div
        id={panelId}
        onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        className={cn(
          "absolute inset-x-0 top-full z-50 mt-3 max-h-[calc(100dvh-7rem)] origin-top overflow-y-auto rounded-3xl p-5 shadow-[0_40px_90px_-30px_#000] glass transition-[opacity,transform,visibility] duration-200 ease-out lg:p-6",
          open ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0",
        )}
      >
        {children}
        <div className="mt-5 flex justify-end border-t border-border pt-4">
          <Link href="/recursos" prefetch={false} className="group inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-semibold text-foreground hover:text-flame-core">
            Ver todos os recursos
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
}
