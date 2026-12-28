"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import { DownloadLink } from "@/components/home/download-link";

import { NAV_LINKS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ChevronDown, Menu, X } from "lucide-react";

/** Menu do celular (abaixo de md): links da página, recursos por grupo (abre e fecha) e o botão de download. */
export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const linkClassName = "flex min-h-12 items-center rounded-2xl px-4 text-lg font-semibold text-foreground";

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Fechar o menu" : "Abrir o menu"}
        onClick={() => setOpen((v) => !v)}
        className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-foreground/[0.07] text-foreground"
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>

      <div
        id={panelId}
        onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        className={cn(
          // absolute (e não fixed): o cabeçalho tem backdrop-filter, que vira o bloco de referência de filhos fixed
          "absolute inset-x-0 top-full z-40 mt-2 max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain rounded-3xl glass p-3 shadow-[0_40px_90px_-20px_#000] transition-[opacity,transform,visibility] duration-200",
          open ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-2 opacity-0",
        )}
      >
        <nav aria-label="Menu">
          <details className="group">
            <summary className={cn(linkClassName, "cursor-pointer justify-between")}>
              Recursos
              <ChevronDown className="size-5 transition-transform duration-200 group-open:rotate-180" aria-hidden />
            </summary>
            <div className="mb-2 rounded-2xl bg-background/60 px-1 py-4">
              {children}
              <Link href="/recursos" prefetch={false} className="mt-4 flex min-h-11 items-center px-3 font-semibold text-flame-core">
                Ver todos os recursos
              </Link>
            </div>
          </details>
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} prefetch={false} className={linkClassName}>
              {label}
            </Link>
          ))}
        </nav>
        <DownloadLink className="mt-3 w-full" />
      </div>
    </div>
  );
}
