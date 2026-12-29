"use client";

import { type RefObject, useEffect, useRef } from "react";

import { MEDIA, withGsap } from "./gsap";

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
/** Trecho `from`–`to` do progresso, de 0 a 1 e com saída suave. */
export const phase = (progress: number, from: number, to: number) => {
  const t = clamp((progress - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Cena presa à rolagem: diz quanto da seção já passou (0 a 1) enquanto o palco `sticky` fica parado. Quem prende é o CSS;
 * o ScrollTrigger só mede e amacia. Com "reduzir movimento" a cena não prende e recebe 1, o estado final.
 */
export function useScene(ref: RefObject<HTMLElement | null>, onProgress: (progress: number) => void) {
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });

  useEffect(() => {
    callback.current(prefersStill() ? 1 : 0);
    return withGsap(({ gsap }) => {
      const media = gsap.matchMedia();
      media.add(MEDIA.moving, () => {
        const scene = { p: 0 };
        gsap.to(scene, {
          p: 1,
          ease: "none",
          onUpdate: () => callback.current(scene.p),
          scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: 0.35 },
        });
        callback.current(0);
      });
      media.add(MEDIA.still, () => callback.current(1));
      return () => media.revert();
    });
  }, [ref]);
}

/**
 * Tamanho e lugar de um elemento dentro do palco (o pai), medidos só quando algo muda de tamanho. Ler `offsetWidth` a cada
 * frame obrigaria o navegador a refazer o layout da página inteira.
 */
export function useBox(ref: RefObject<HTMLElement | null>) {
  const box = useRef({ left: 0, top: 0, width: 280, stageWidth: 0, stageHeight: 0 });
  useEffect(() => {
    const el = ref.current;
    const stage = el?.parentElement;
    if (!el || !stage) {
      return;
    }
    const measure = () => {
      box.current = { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, stageWidth: stage.clientWidth, stageHeight: stage.clientHeight };
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    size.observe(stage);
    return () => size.disconnect();
  }, [ref]);
  return box;
}

type LoopOptions = {
  /** Roda uma vez, quando o elemento chega perto da tela pela primeira vez. Devolve a função de cada frame. */
  setup: () => ((now: number, delta: number) => void) | null;
  /** Faixa da tela em que o laço roda (`rootMargin` do IntersectionObserver). */
  rootMargin?: string;
};

/** Laço de animação que só roda com o elemento na tela e a aba visível. Com "reduzir movimento", desenha um frame só. */
export function useVisibleLoop(ref: RefObject<HTMLElement | null>, { setup, rootMargin = "10% 0px" }: LoopOptions) {
  const setupRef = useRef(setup);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    let frame: ReturnType<LoopOptions["setup"]> | undefined;
    let raf = 0;
    let last = 0;
    let onScreen = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = (now: number) => {
      raf = still.matches ? 0 : requestAnimationFrame(tick);
      frame?.(now, last ? Math.min(100, now - last) : 16);
      last = now;
    };
    const update = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      if (onScreen && document.visibilityState === "visible") {
        frame ??= setupRef.current();
        raf = requestAnimationFrame(tick);
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = Boolean(entry?.isIntersecting);
        update();
      },
      { rootMargin },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    still.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      still.removeEventListener("change", update);
    };
  }, [ref, rootMargin]);
}
