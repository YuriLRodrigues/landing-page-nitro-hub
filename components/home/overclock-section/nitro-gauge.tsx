"use client";

import { useEffect, useRef } from "react";

import { useVisibleLoop } from "@/components/motion/use-scene";
import { Photo } from "@/components/ui/photo";

import photoSmall from "@/assets/nitro-p.webp";
import photo from "@/assets/nitro.webp";

type Puff = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; turn: number };

type NitroGaugeProps = {
  /** Ângulo do ponteiro, de -135 a 135. */
  angle: number;
  /** De 0 a 1: quanto o ponteiro treme e quanta névoa sai da válvula. */
  risk: number;
};

/** Área da névoa dentro da foto, em %, e a saída da válvula dentro dessa área. */
const MIST = { left: 38, top: 44, width: 62, height: 56 };
const VALVE = { x: 0.47, y: 0.43 };
const WIDTH = 520;
const HEIGHT = 352;

/** Um tufo de vapor: vários círculos macios, para a borda não ficar redonda. */
function drawPuff() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 128;
  const ctx = sprite.getContext("2d");
  for (const [x, y, r, alpha] of [
    [64, 64, 60, 0.34],
    [44, 52, 34, 0.26],
    [84, 58, 30, 0.24],
    [60, 86, 32, 0.22],
    [78, 82, 24, 0.2],
  ] as const) {
    if (ctx) {
      const light = ctx.createRadialGradient(x, y, 0, x, y, r);
      light.addColorStop(0, `rgb(206 222 255 / ${alpha})`);
      light.addColorStop(1, "rgb(170 190 255 / 0)");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, 128, 128);
    }
  }
  return sprite;
}

/**
 * A garrafa de nitro na bancada. A foto é um render próprio (assets/nitro.webp); o ponteiro e a névoa são desenhados por
 * cima, nas coordenadas da foto. Se ela mudar, mude --gx e --gy (centro do manômetro) e VALVE.
 */
export function NitroGauge({ angle, risk }: NitroGaugeProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tremor = useRef<HTMLSpanElement>(null);
  const level = useRef({ risk, burst: 0 });

  useEffect(() => {
    level.current.burst = level.current.risk === risk ? 0 : 0.7;
    level.current.risk = risk;
  }, [risk]);

  useVisibleLoop(box, {
    setup() {
      const ctx = canvas.current?.getContext("2d");
      if (!ctx) {
        return null;
      }
      const sprite = drawPuff();
      const puffs: Puff[] = [];
      let owed = 0;
      let smooth = risk;
      return (now, delta) => {
        const dt = Math.min(50, delta) / 1000;
        const state = level.current;
        state.burst *= Math.exp(-dt * 1.6);
        smooth += (state.risk - smooth) * (1 - Math.exp(-dt * 2));

        const shake = Math.sin(now / 37) * 0.5 + Math.sin(now / 23.3) * 0.32 + Math.sin(now / 260) * 0.9;
        if (tremor.current) {
          tremor.current.style.transform = `rotate(${(shake * (0.35 + smooth * 1.9)).toFixed(2)}deg)`;
        }

        const flow = 0.22 + smooth * 0.78 + state.burst;
        owed += dt * (7 + flow * 30);
        while (owed > 1 && puffs.length < 90) {
          owed--;
          const spread = (Math.random() - 0.5) * 0.55;
          const push = 46 + flow * 190 * (0.55 + Math.random() * 0.75);
          puffs.push({
            x: VALVE.x * WIDTH,
            y: VALVE.y * HEIGHT,
            vx: Math.cos(1.05 + spread) * push * 0.75,
            vy: Math.sin(1.05 + spread) * push,
            age: 0,
            life: 2.2 + Math.random() * 1.8,
            size: 7 + Math.random() * 9,
            turn: Math.random() * 6,
          });
        }
        owed = Math.min(owed, 1);

        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        for (let i = puffs.length - 1; i >= 0; i--) {
          const puff = puffs[i];
          if (!puff) {
            continue;
          }
          puff.age += dt;
          const t = puff.age / puff.life;
          if (t >= 1) {
            puffs.splice(i, 1);
            continue;
          }
          // O vapor frio desce, bate na bancada e se espalha rente a ela.
          const floor = HEIGHT * 0.86;
          puff.vx *= 1 - dt * 0.7;
          puff.vy = puff.y > floor ? puff.vy * (1 - dt * 6) : puff.vy * (1 - dt * 0.9) + dt * 16;
          puff.vx += (puff.y > floor ? Math.sign(puff.vx || 1) * 44 : 0) * dt;
          puff.x += puff.vx * dt;
          puff.y += puff.vy * dt;
          const size = puff.size * (1 + t * 15);
          ctx.globalAlpha = Math.min(1, t * 7) * (1 - t) ** 1.7 * (0.2 + flow * 0.2);
          ctx.setTransform(1, 0, 0, 1, puff.x, puff.y);
          ctx.rotate(puff.turn + t * 0.7);
          ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      };
    },
  });

  return (
    <div ref={box} className="relative [--gx:65.28%] [--gy:32.19%]">
      <Photo
        src={photo}
        small={photoSmall}
        sizes="(max-width: 1024px) 150vw, 70vw"
        alt="Garrafa de nitro de metal escovado numa bancada, com manômetro, válvula com gelo e mangueira"
        // Em camada própria: a primeira pintura da foto não trava a rolagem.
        className="h-auto w-full will-change-transform"
      />
      <canvas
        ref={canvas}
        width={WIDTH}
        height={HEIGHT}
        className="pointer-events-none absolute mix-blend-screen motion-reduce:hidden"
        style={{ left: `${MIST.left}%`, top: `${MIST.top}%`, width: `${MIST.width}%`, height: `${MIST.height}%` }}
        aria-hidden
      />
      <span
        className="absolute h-[16.6%] w-[1.6%] origin-bottom transition-transform duration-[1100ms] ease-[linear(0,0.32_12%,0.86_25%,1.09_36%,1.12_42%,1.01_57%,0.98_67%,1)]"
        style={{ left: "calc(var(--gx) - 0.8%)", bottom: "calc(100% - var(--gy))", transform: `rotate(${angle}deg)` }}
        aria-hidden
      >
        <span ref={tremor} className="absolute inset-0 origin-bottom">
          <span className="absolute inset-x-0 top-0 -bottom-[24%] translate-x-[45%] translate-y-[2%] bg-black/45 [clip-path:polygon(42%_0,58%_0,100%_82%,78%_100%,22%_100%,0_82%)]" />
          <span className="absolute inset-x-0 top-0 -bottom-[24%] bg-[linear-gradient(90deg,#fff_50%,#b9c6ea_50%)] [clip-path:polygon(42%_0,58%_0,100%_82%,78%_100%,22%_100%,0_82%)]" />
        </span>
      </span>
      <span
        className="absolute aspect-square w-[3%] -translate-1/2 rounded-full bg-[linear-gradient(130deg,#f4f6ff,#6f7390_45%,#d9ddf0_62%,#5a5d78)] shadow-[0_3px_8px_#000]"
        style={{ left: "var(--gx)", top: "var(--gy)" }}
        aria-hidden
      />
    </div>
  );
}
