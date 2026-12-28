"use client";

import { useEffect, useRef, useState } from "react";

import { frameMeter } from "./frame-meter";

/** Quantos frames o medidor do topo contou nesta visita. Some se ele não rodou. */
export function FrameCount({ className }: { className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setTotal(frameMeter.total);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <p ref={ref} className={className}>
      {total > 60
        ? `O medidor do topo contou ${total.toLocaleString("pt-BR")} frames nesta visita. No jogo, quem conta é o NITRO HUB.`
        : "No jogo, quem conta os frames é o NITRO HUB."}
    </p>
  );
}
