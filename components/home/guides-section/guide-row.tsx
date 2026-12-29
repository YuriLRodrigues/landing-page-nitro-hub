"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Linha de um guia. A ilustração acorda (`data-live`) com o ponteiro ou o foco em cima; onde não há mouse, quando a linha
 * passa pelo meio da tela, uma vez só. Com "reduzir movimento", já nasce no estado final.
 */
export function GuideRow({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const [live, setLive] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || (!calm && window.matchMedia("(hover: hover) and (pointer: fine)").matches)) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSettled(true);
          observer.disconnect();
        }
      },
      { rootMargin: calm ? "100% 0px" : "-38% 0px -38% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const wake = (event: { pointerType?: string }) => event.pointerType !== "touch" && setLive(true);
  const rest = (event: { pointerType?: string }) => event.pointerType !== "touch" && setLive(false);

  return (
    <li
      ref={ref}
      data-live={live || settled || undefined}
      onPointerEnter={wake}
      onPointerLeave={rest}
      onFocus={() => setLive(true)}
      onBlur={() => setLive(false)}
      className={className}
    >
      {children}
    </li>
  );
}
