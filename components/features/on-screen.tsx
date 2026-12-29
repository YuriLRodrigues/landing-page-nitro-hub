"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** Marca `data-on` só enquanto está na tela: as animações CSS dentro dele esperam por isso. */
export function OnScreen({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setOn(Boolean(entry?.isIntersecting)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} data-on={on || undefined} className={className} aria-hidden>
      {children}
    </div>
  );
}
