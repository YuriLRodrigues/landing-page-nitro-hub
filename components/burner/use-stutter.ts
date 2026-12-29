import { useState } from "react";

import { prefersStill } from "@/components/motion/use-scene";

import { frameMeter, type FrameStats } from "./frame-meter";
import { measureAgain, worst } from "./meter-loop";

/** Tempo que o botão trava a página, em ms: um engasgo fácil de sentir. */
const STUTTER_MS = 140;

export type StutterReport = { ms: number; before: FrameStats; after: FrameStats };

/** Trava a página de propósito, um frame só, e conta o que mudou nos números. */
export function useStutter() {
  const [report, setReport] = useState<StutterReport | null>(null);

  const stutter = () => {
    const before = frameMeter.stats();
    worst.ms = 0;
    requestAnimationFrame(() =>
      setTimeout(() => {
        const end = performance.now() + STUTTER_MS;
        while (performance.now() < end);
      }),
    );
    measureAgain();
    window.setTimeout(
      () => {
        const after = frameMeter.stats();
        if (before && after) {
          setReport({ ms: worst.ms, before, after });
        }
      },
      prefersStill() ? 3600 : 700,
    );
  };

  return { report, stutter };
}
