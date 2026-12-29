"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { MEDIA, withGsap } from "./gsap";

/** Cor da barra do topo em cada seção. Todas têm contraste de pelo menos 4,5:1 com o texto branco do botão. */
const ACCENTS = { recursos: "#6150f0", gargalo: "#1a6fc9", desempenho: "#1a6fc9", "cuidar-do-pc": "#c0431a", overclock: "#6150f0" } as const;

/**
 * A rolagem do site. Com mouse, o Lenis amacia a roda e anda junto com o ScrollTrigger, no mesmo relógio (`gsap.ticker`).
 * No toque e com "reduzir movimento", a rolagem é a do navegador. O Lenis usa a posição real da página: teclado, Ctrl+F,
 * âncoras e voltar continuam funcionando.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(
    () =>
      withGsap(({ gsap, ScrollTrigger }) => {
        const media = gsap.matchMedia();
        media.add(MEDIA.mouse, () => {
          let stop = () => {};
          let gone = false;
          // Só quem usa mouse baixa o Lenis.
          void import("lenis")
            .then(({ default: Lenis }) => {
              if (gone) {
                return;
              }
              const lenis = new Lenis({ lerp: 0.14, anchors: true, stopInertiaOnNavigate: true });
              const tick = (time: number) => lenis.raf(time * 1000);
              lenis.on("scroll", ScrollTrigger.update);
              gsap.ticker.add(tick);
              gsap.ticker.lagSmoothing(0);
              stop = () => {
                gsap.ticker.remove(tick);
                gsap.ticker.lagSmoothing(500, 33);
                lenis.destroy();
              };
            })
            .catch(() => undefined);
          return () => {
            gone = true;
            stop();
          };
        });
        return () => media.revert();
      }),
    [],
  );

  useEffect(
    () =>
      withGsap(({ ScrollTrigger }) => {
        // Pergunta que abre ou imagem que chega mudam a altura: as cenas de baixo medem de novo.
        let height = document.body.offsetHeight;
        let timer = 0;
        const size = new ResizeObserver(() => {
          if (Math.abs(document.body.offsetHeight - height) > 2) {
            height = document.body.offsetHeight;
            window.clearTimeout(timer);
            timer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
          }
        });
        size.observe(document.body);

        const root = document.documentElement;
        const triggers = Object.entries(ACCENTS).flatMap(([id, color]) => {
          const trigger = document.getElementById(id);
          return trigger
            ? ScrollTrigger.create({
                trigger,
                start: "top 40%",
                end: "bottom 40%",
                onToggle({ isActive }) {
                  if (isActive) {
                    root.style.setProperty("--accent", color);
                  } else if (root.style.getPropertyValue("--accent") === color) {
                    root.style.removeProperty("--accent");
                  }
                },
              })
            : [];
        });
        return () => {
          size.disconnect();
          window.clearTimeout(timer);
          triggers.forEach((trigger) => trigger.kill());
          root.style.removeProperty("--accent");
        };
      }),
    [pathname],
  );

  return null;
}
