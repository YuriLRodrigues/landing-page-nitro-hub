"use client";

import { type ReactNode, useCallback, useRef, useState } from "react";

import { phase, prefersStill, useBox, useScene } from "@/components/motion/use-scene";

import { BurnerCanvas } from "./burner-canvas";
import type { BurnerShape } from "./burner-renderer";
import { StillRing } from "./still-ring";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** O fim da página: a linha de frames volta a ser anel, em volta do que estiver dentro. */
export function ClosingBurner({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const box = useBox(ringRef);
  const closed = useRef(1);
  const pressure = useRef(0);
  const [live, setLive] = useState(false);

  const shape = useRef((width: number, height: number): BurnerShape => {
    const radius = box.current.width / 2;
    const t = closed.current;
    return {
      x: width / 2,
      y: mix(height * 0.72, box.current.top, t),
      bend: t ** 1.35,
      length: mix(width * 1.02, Math.PI * 2 * radius, t),
      unit: mix(Math.min(height * 0.46, width * 0.62), radius, t),
    };
  });

  useScene(trackRef, (p) => {
    if (prefersStill()) {
      return;
    }
    closed.current = phase(p, 0, 0.6);
    pressure.current = phase(p, 0.6, 1) * 0.6;
    const shown = phase(p, 0.3, 0.6);
    contentRef.current?.style.setProperty("opacity", String(shown));
    contentRef.current?.style.setProperty("scale", String(0.86 + shown * 0.14));
    if (contentRef.current) {
      contentRef.current.inert = shown < 0.3;
    }
  });

  const onReady = useCallback(() => setLive(true), []);

  return (
    <div ref={trackRef} className="scene:-mt-[30svh] scene:h-[165svh]">
      <div className="relative min-h-[calc(var(--r)*3.2)] overflow-clip [--r:min(43vw,33svh,24rem)] scene:sticky scene:top-0 scene:h-svh">
        <BurnerCanvas shape={shape} pressure={pressure} onReady={onReady} />
        <div ref={ringRef} className="absolute top-[calc(50%-var(--r))] left-[calc(50%-var(--r))] size-[calc(var(--r)*2)]">
          <StillRing hidden={live} />
          <div ref={contentRef} className="absolute inset-0 flex flex-col items-center justify-center px-[9%] text-center">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
