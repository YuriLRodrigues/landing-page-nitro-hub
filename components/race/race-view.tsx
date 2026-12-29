"use client";

import { useEffect, useRef } from "react";

import { clamp, useBox, useVisibleLoop } from "@/components/motion/use-scene";
import { Photo } from "@/components/ui/photo";

import ship from "@/assets/nave.webp";
import poster from "@/assets/pista.webp";
import { cn } from "@/lib/utils";

import type { RaceControl } from "./race-control";
import type { RaceRenderer } from "./race-renderer";

type RaceViewProps = {
  control?: RaceControl;
  className?: string;
  /** Largura da nave, em % da cena. */ shipClassName?: string;
  /** Altura da nave na cena. */ liftClassName?: string;
  steer?: boolean;
};

const MAX_PIXELS = 1_100_000;

type SharedRace = { canvas: HTMLCanvasElement; race: RaceRenderer };
let shared: Promise<SharedRace | null> | null = null;

/** Uma pista só para a página inteira: compilada uma vez, longe da tela, e levada para a cena que estiver à vista. A abertura espera por ela para não compilar junto. */
export function loadRace() {
  shared ??= import("./race-renderer")
    .then(async ({ createRace }) => {
      const canvas = document.createElement("canvas");
      canvas.className = "absolute inset-0 size-full";
      const race = await createRace(canvas);
      if (!race) {
        return null;
      }
      // O primeiro desenho é o caro: sai pequeno, antes de alguém ver.
      race.resize(64, 36);
      race.draw({ distance: 112, ship: 0, curve: 0.4, boost: 0.4 });
      return { canvas, race };
    })
    .catch(() => null);
  return shared;
}

/** O "jogo" das demonstrações: uma corrida inventada, desenhada ao vivo. A nave segue o ponteiro. */
export function RaceView({ control, className, shipClassName = "w-[46%] max-w-[44rem] min-w-[19rem]", liftClassName = "-translate-y-[3svh]", steer = true }: RaceViewProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const view = useBox(hostRef);
  const raceRef = useRef<SharedRace | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          observer.disconnect();
          void loadRace().then((loaded) => (raceRef.current = loaded));
        }
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useVisibleLoop(boxRef, {
    rootMargin: "0px 0px -8% 0px",
    setup() {
      const box = boxRef.current;
      const host = hostRef.current;
      const craft = shipRef.current;
      if (!box || !host || !craft) {
        return null;
      }
      let quality = window.innerWidth < 700 ? 0.8 : 1;
      let distance = 112;
      let position = 0;
      let target = 0;
      let idle = 1;
      let slow = 0;
      let frames = 0;
      let size = "";
      let graph = 0;
      let life = 1 - (control?.load ?? 0);

      box.addEventListener("pointermove", (event) => {
        if (steer && event.pointerType !== "touch") {
          const rect = box.getBoundingClientRect();
          target = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
          idle = 0;
        }
      });
      box.addEventListener("pointerleave", () => (idle = 1));

      return (now, delta) => {
        const { race, canvas } = raceRef.current ?? {};
        const step = Math.min(100, delta) / 1000;
        graph += delta;
        if (graph > 40) {
          graph = 0;
          control?.sample();
        }

        const { stageWidth: width, stageHeight: height } = view.current;
        if (!width || !height) {
          return;
        }
        const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (width * height))) * quality;
        const nextSize = `${Math.round(width * scale)}x${Math.round(height * scale)}`;
        if (canvas && canvas.parentElement !== host) {
          host.append(canvas);
          size = "";
        }
        if (race && nextSize !== size) {
          size = nextSize;
          race.resize(Math.round(width * scale), Math.round(height * scale));
        }
        // PC simples: menos pixels antes de deixar a página pesada.
        slow += delta > 24 ? 1 : 0;
        if (++frames === 60) {
          if (slow > 25 && quality > 0.45) {
            quality *= 0.72;
          }
          frames = slow = 0;
        }

        life += (1 - (control?.load ?? 0) - life) * (1 - Math.exp(-step * 6));
        distance += step * (26 + 34 * life);
        const drift = Math.sin(now / 2300) * 0.32 + Math.sin(now / 910) * 0.08;
        const goal = idle ? drift : target * 0.85;
        const speed = goal - position;
        position += speed * (1 - Math.exp(-step * 3.4));
        // Enquanto a pista não fica pronta, quem apaga é a imagem parada.
        if (!race && posterRef.current) {
          posterRef.current.style.opacity = String(0.4 + 0.6 * life);
        }
        race?.draw({ distance, ship: position, curve: Math.sin(distance / 210) * 0.9, boost: life * (0.4 + 0.15 * Math.sin(now / 700)), life: 0.3 + 0.7 * life });
        craft.style.transform = `translate3d(${position * 46}%, ${Math.sin(now / 420) * 1.6}%, 0) rotate(${speed * 13}deg)`;
        craft.style.setProperty("--burn", String((0.5 + 0.5 * life) * (0.86 + Math.random() * 0.28)));
      };
    },
  });

  return (
    <div ref={boxRef} className={cn("absolute inset-0 overflow-hidden bg-[#0b0a22]", className)} aria-hidden>
      <div ref={posterRef} className="absolute inset-0">
        <Photo src={poster} alt="" className="size-full object-cover" />
      </div>
      <div ref={hostRef} className="absolute inset-0" />
      <div className={cn("absolute inset-x-0 bottom-0 flex justify-center", liftClassName)}>
        <div ref={shipRef} className={cn("relative will-change-transform", shipClassName)}>
          <Photo src={ship} alt="" className="h-auto w-full" />
          <span className="race-flame left-[29.4%]" />
          <span className="race-flame left-[70.6%]" />
        </div>
      </div>
    </div>
  );
}
