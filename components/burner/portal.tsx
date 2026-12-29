"use client";

import { type FocusEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { clamp, phase, prefersStill } from "@/components/motion/use-scene";
import { loadRace } from "@/components/race/race-view";
import { Container } from "@/components/ui/container";
import { Photo } from "@/components/ui/photo";

import ship from "@/assets/nave.webp";
import poster from "@/assets/pista.webp";
import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";

import { frameMeter, type FrameStats, SMOOTH_MS } from "./frame-meter";
import { listenToFrames } from "./meter-loop";
import { decimal, Fps, PortalOverlay, whole } from "./portal-overlay";
import type { PortalRenderer } from "./portal-renderer";
import { StillRing } from "./still-ring";
import { type StutterReport, useStutter } from "./use-stutter";

/** Teto de pixels do desenho: acima disso o ganho não aparece e o PC simples sente. */
const MAX_PIXELS = 1_100_000;
/** O mesmo para a pista vista pelo anel, que é a parte cara. */
const RACE_PIXELS = 560_000;
/** Quase zero em vez de zero: invisível, mas o navegador já deixa a peça pintada. */
const FAINT = 0.004;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Interpola tamanho como uma câmera que se aproxima: cada trecho multiplica pelo mesmo tanto. */
const zoom = (a: number, b: number, t: number) => a * (b / a) ** t;
/** Trecho do progresso sem arrancada lenta: responde no primeiro toque. */
const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from));

/** Centro e tamanho de um elemento dentro do palco, sem contar o que a animação deslocou. */
function place(el: HTMLElement, stage: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let node: HTMLElement | null = el; node && node !== stage; node = node.offsetParent as HTMLElement | null) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { x: left + el.offsetWidth / 2, y: top + el.offsetHeight / 2, width: el.offsetWidth, height: el.offsetHeight };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Espera a página terminar de abrir e ficar um tempo sem rolar: o preparo da cena não disputa a placa com a rolagem. */
async function whenCalm(ms: number) {
  if (document.readyState !== "complete") {
    await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  }
  let last = performance.now();
  const note = () => {
    last = performance.now();
  };
  const signs = ["scroll", "wheel", "touchmove"];
  signs.forEach((sign) => window.addEventListener(sign, note, { passive: true }));
  while (performance.now() - last < ms) {
    await sleep(ms - (performance.now() - last) + 20);
  }
  signs.forEach((sign) => window.removeEventListener(sign, note));
}

const style = (el: HTMLElement | null, name: string, value: string | number) => el?.style.setProperty(name, String(value));

/** O engasgo derrubou o 1% low? Se a página já vinha travando, ele não muda. */
const fell = ({ before, after }: StutterReport) => Math.round(after.low) < Math.round(before.low);

type PortalProps = {
  /** A apresentação, ao lado do anel. */
  children: ReactNode;
  /** O convite do fim, já dentro do jogo. */
  ending: ReactNode;
};

/**
 * A abertura: um anel com uma chama para cada frame desta página e o jogo do outro lado. Rolar atravessa o anel, e o FPS que
 * estava no meio dele pousa no overlay. Sem WebGL, o anel parado cresce e a foto da pista aparece no lugar.
 */
export function Portal({ children, ending }: PortalProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const landingRef = useRef<HTMLParagraphElement>(null);
  const endingRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<FrameStats | null>(null);
  const [live, setLive] = useState(false);
  const [inside, setInside] = useState(false);
  const { report, stutter } = useStutter();
  /** Muda quando a pessoa liga ou desliga "reduzir movimento": a cena recomeça do jeito certo. */
  const [restart, setRestart] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setRestart((times) => times + 1);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const slot = slotRef.current;
    const number = numberRef.current;
    const landing = landingRef.current;
    const craft = shipRef.current;
    if (!track || !stage || !canvas || !slot || !number || !landing || !craft) {
      return;
    }
    if (prefersStill()) {
      return listenToFrames({
        stats(measured) {
          setStats(measured);
          setInside(true);
        },
      });
    }

    let portal: PortalRenderer | null = null;
    /** A cena em WebGL já terminou de aparecer: a foto e o anel parado, por baixo dela, podem sair. */
    let settled = false;
    let settling = 0;
    let gone = false;
    let stop: (() => void) | null = null;
    let drawn = 0;
    let quality = 1;
    let slow = 0;
    let last = 0;
    let time = 6;
    let distance = 60;
    let position = 0;
    let gas = 1.4;
    let p = 0;
    let shown = -1;
    let within = false;
    let faint = 0;
    const pointer = { x: 0, y: 0, on: false, heat: 0, lookX: 0, lookY: 0 };

    const measure = () => ({
      start: track.getBoundingClientRect().top + window.scrollY,
      reach: Math.max(1, track.offsetHeight - window.innerHeight),
      width: stage.clientWidth,
      height: stage.clientHeight,
      ring: place(slot, stage),
      from: place(number, stage),
      to: place(landing, stage),
      ship: craft.offsetWidth,
      lying: window.matchMedia("(max-height: 32rem) and (orientation: landscape)").matches,
    });
    let box = measure();

    const resize = () => {
      const { width, height } = box;
      if (width && height) {
        portal?.resize(width, height, Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (width * height))));
      }
    };
    const sizes = new ResizeObserver(() => {
      const { width, height } = box;
      box = measure();
      shown = -1;
      if (box.width !== width || box.height !== height) {
        resize();
      }
    });
    [stage, slot, number, landing].forEach((el) => sizes.observe(el));

    /** O que só depende da rolagem: o texto sai, o overlay se monta, o convite chega. */
    const arrange = (open: number) => {
      shown = p;
      const leave = span(p, 0, 0.13);
      // Um fio abaixo de 1: o texto já é composto como na saída, e o primeiro toque na roda não prepara nada.
      const full = faint ? 0.999 : 1;
      style(introRef.current, "opacity", Math.min(full, 1 - leave));
      style(introRef.current, "transform", box.width < 1024 ? `translate3d(0, ${leave * 3}rem, 0)` : `translate3d(${leave * -4}rem, 0, 0)`);
      style(introRef.current, "pointer-events", leave > 0.5 ? "none" : "auto");
      style(slot, "--extras", Math.min(full, 1 - span(p, 0, 0.13)));
      style(buttonRef.current, "pointer-events", p > 0.08 ? "none" : "auto");
      style(posterRef.current, "opacity", settled ? 0 : open * open);
      if (!settled) {
        style(ringRef.current, "transform", `scale(${1 + open * 3})`);
        style(ringRef.current, "opacity", 1 - span(open, 0.2, 0.7));
      }
      style(shadeRef.current, "opacity", Math.max(faint, span(p, 0.4, 0.75)));
      const swap = span(p, 0.6, 0.66);
      style(number, "opacity", 1 - swap);
      style(overlayRef.current, "opacity", Math.max(faint, swap));
      style(overlayRef.current, "--build", span(p, 0.63, 0.92));
      const arrive = phase(p, 0.74, 0.95);
      style(endingRef.current, "opacity", Math.max(faint, arrive));
      style(endingRef.current, "transform", `translate3d(0, ${(1 - arrive) * 2.5}rem, 0)`);
      style(endingRef.current, "pointer-events", arrive > 0.6 ? "auto" : "none");
      style(craft, "opacity", Math.max(faint, span(p, 0.3, 0.4)));
      if (within !== p > 0.5) {
        within = !within;
        setInside(within);
      }
    };

    const frame = (now: number) => {
      const delta = Math.min(100, last ? now - last : 16);
      const step = delta / 1000;
      // A rolagem vem amaciada. Quem abre a página já no meio (recarregou, voltou) cai direto no ponto certo.
      const scrolled = clamp((window.scrollY - box.start) / box.reach);
      p = last && Math.abs(scrolled - p) > 0.0005 ? p + (scrolled - p) * (1 - Math.exp(-step * 12)) : scrolled;
      last = now;
      time += step;
      const { width, height, ring, from, to } = box;
      const radius = ring.width / 2;
      const travel = span(p, 0, 0.72);
      const open = travel * (1.25 - 0.25 * travel);
      if (p !== shown) {
        arrange(open);
      }

      const ease = 1 - Math.exp(-step * 7);
      const { on } = pointer;
      pointer.heat += ((on ? 1 : 0) - pointer.heat) * ease;
      pointer.lookX += ((on ? clamp((pointer.x / width) * 2 - 1, -1, 1) : 0) - pointer.lookX) * ease;
      pointer.lookY += ((on ? clamp((pointer.y / height) * 2 - 1, -1, 1) : 0) - pointer.lookY) * ease;
      const tilt: [number, number] = [
        (pointer.lookX * 0.42 - 0.24 + Math.sin(time * 0.5) * 0.06) * (1 - open),
        (pointer.lookY * 0.26 + 0.07 + Math.sin(time * 0.37) * 0.05) * (1 - open),
      ];
      gas -= gas * (1 - Math.exp(-delta / 700));

      // A leitura acompanha a boca do tubo. Na travessia, o número voa até o lugar dele no overlay.
      const swayX = Math.sin(tilt[0]) * radius * 0.4;
      const swayY = Math.sin(tilt[1]) * radius * 0.28;
      style(readoutRef.current, "transform", `translate3d(${swayX}px, ${swayY}px, 0)`);
      const flight = phase(p, 0.06, 0.6);
      const x = mix(0, to.x - from.x - swayX, flight);
      const y = mix(0, to.y - from.y - swayY, flight);
      number.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${mix(1, to.height / from.height, flight)})`;

      const turn = (pointer.heat > 0.3 ? pointer.lookX * 0.8 : Math.sin(now / 2300) * 0.34) - position;
      position += turn * (1 - Math.exp(-step * 3.4));
      distance += step * mix(26, 60, open);
      const enter = 1 - phase(p, 0.28, 0.74);
      // Celular deitado: a nave cabe no vão entre o overlay e o convite, quase sem balançar.
      const { lying } = box;
      const room = Math.max(0, Math.min(box.ship * (lying ? 0.04 : 0.4), (width - box.ship) / 2 - 12));
      craft.style.transform = `translate3d(${position * room + (lying ? 28 : 0)}px, ${enter * 125 + Math.sin(now / 420) * 1.5}%, 0) rotate(${turn * 12 + position * 2.5}deg)`;
      craft.style.setProperty("--burn", String(0.85 + Math.random() * 0.28 + enter * 0.4));

      if (!portal || !width) {
        return;
      }
      const cx = mix(ring.x, width / 2, open);
      const cy = mix(ring.y, height / 2, open);
      const r = zoom(radius, Math.hypot(width, height) * 0.95, open);
      const camera = { x: mix(ring.x + radius * 0.1, width / 2, open), y: mix(ring.y + radius * 0.3, height * 0.47, open), height: zoom(radius * 2.6, height, open) };
      // O quadro do jogo nunca fica menor que a parte do anel que está na tela.
      camera.height = Math.max(camera.height, 2 * (camera.y - Math.max(0, cy - r * 1.06)), 2 * (Math.min(height, cy + r * 1.06) - camera.y));
      const alive = portal.draw({
        x: cx,
        y: cy,
        radius: r,
        tilt,
        floor: ring.y + radius * 1.32,
        mirror: (1 - span(p, 0, 0.2)) * (width < 1024 ? 0 : 1),
        open: open * open,
        gas: gas + open * 0.6,
        camera,
        pointer: [pointer.x, pointer.y, pointer.heat],
        time,
        race: { distance, ship: -position, curve: 0.55 + Math.sin(distance / 260) * 0.75, boost: 0.25 + open * 0.35 },
        racePixels: RACE_PIXELS * quality,
        slots: frameMeter.slots,
        head: frameMeter.head,
        typical: Math.max(frameMeter.typical, SMOOTH_MS),
      });
      if (!alive) {
        portal = null;
        drawn = 0;
        settled = false;
        window.clearTimeout(settling);
        shown = -1;
        setLive(false);
        return;
      }
      if (++drawn === 2) {
        setLive(true);
        settling = window.setTimeout(() => {
          settled = true;
          shown = -1;
        }, 800);
      } else if (drawn === 12) {
        // Preparar a cena também é carregar: esses frames não contam no 1% low.
        frameMeter.restart();
      }
      // PC simples: uma pista com menos pixels antes de deixar a página pesada.
      slow += delta > 18 ? 1 : 0;
      if (drawn % 40 === 0) {
        if (slow > 20 && quality > 0.35) {
          quality *= 0.75;
        }
        slow = 0;
      }
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }
      const rect = stage.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.on = pointer.y >= 0 && pointer.y <= rect.height;
    };
    const onLeave = () => {
      pointer.on = false;
    };

    // Para quando a corrida da seção seguinte entra: só um desenho em WebGL roda por vez.
    const visible = new IntersectionObserver(
      ([entry]) => {
        stop?.();
        stop = null;
        last = 0;
        window.removeEventListener("pointermove", onPointer);
        if (entry?.isIntersecting) {
          stop = listenToFrames({ frame, stats: setStats });
          window.addEventListener("pointermove", onPointer, { passive: true });
        }
      },
      { rootMargin: "-92% 0px 0px 0px" },
    );
    visible.observe(track);
    document.documentElement.addEventListener("pointerleave", onLeave);

    const prepare = async () => {
      await whenCalm(400);
      // As peças da travessia já ficam abertas e pintadas: nada para preparar no meio da rolagem.
      await Promise.all([...craft.querySelectorAll("img")].map((image) => ((image.loading = "eager"), image.decode().catch(() => undefined))));
      faint = FAINT;
      shown = -1;
      // A pista das outras cenas compila primeiro: a daqui é igual, e sai pronta da memória da placa.
      const [{ createPortal }, race] = await Promise.all([import("./portal-renderer"), loadRace()]);
      if (!race || gone) {
        return;
      }
      await whenCalm(300);
      const made = await createPortal(canvas);
      if (made && !gone) {
        portal = made;
        shown = -1;
        resize();
      }
    };
    prepare().catch(() => undefined);

    return () => {
      gone = true;
      window.clearTimeout(settling);
      setLive(false);
      // Quem liga "reduzir movimento" no meio da visita volta para a composição parada, do CSS.
      [introRef, slotRef, ringRef, readoutRef, numberRef, buttonRef, posterRef, shadeRef, shipRef, overlayRef, endingRef].forEach((ref) => ref.current?.removeAttribute("style"));
      stop?.();
      sizes.disconnect();
      visible.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [restart]);

  /** Quem chega pelo Tab a algo que a rolagem escondeu vai para o ponto da cena em que ele aparece. */
  const reveal = (at: "start" | "end") => (event: FocusEvent) => {
    const track = trackRef.current;
    if (!track || prefersStill() || !event.target.matches(":focus-visible")) {
      return;
    }
    requestAnimationFrame(() => {
      const start = track.getBoundingClientRect().top + window.scrollY;
      const reach = track.offsetHeight - window.innerHeight;
      const top = at === "start" ? start : start + reach;
      if (Math.abs(window.scrollY - top) > reach * 0.06) {
        window.scrollTo({ top, behavior: "instant" });
      }
    });
  };

  return (
    <div
      ref={trackRef}
      className="relative [--ring:min(29vw,max(4.75rem,calc((var(--stage)-34rem)*0.36)))] [--stage:max(100svh,42.5rem)] lg:[--ring:min(16vw,calc(var(--stage)*0.26),17rem)] lg:[--stage:max(100svh,36rem)] scene:h-[calc(var(--stage)+100svh)]"
    >
      {/* Em tela mais baixa que o palco, ele rola até mostrar o fim e só então prende. */}
      <div ref={stageRef} className="relative overflow-clip scene:sticky scene:top-[min(0px,calc(100svh-var(--stage)))] scene:h-(--stage)">
        <canvas
          ref={canvasRef}
          className={cn("pointer-events-none absolute inset-0 z-1 hidden size-full transition-opacity duration-700 scene:block", !live && "opacity-0")}
          aria-hidden
        />

        <div className="relative z-4 h-(--stage) scene:pointer-events-none" onFocus={reveal("start")}>
          <Container className="flex h-full flex-col-reverse justify-between gap-3 pt-19 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:flex-row lg:items-center lg:pb-0">
            <div ref={introRef} className="relative lg:w-[min(43rem,53%)] scene:pointer-events-auto scene:will-change-[transform,opacity]">
              {children}
            </div>

            <div
              ref={slotRef}
              role="group"
              aria-label="Medidor de FPS desta página"
              className="relative mx-auto mt-[calc(var(--ring)*0.3)] size-[calc(var(--ring)*2)] shrink-0 lg:mt-0 lg:mr-[calc(26vw-var(--ring)-max(2rem,50vw-38rem))] lg:ml-0"
            >
              <div ref={ringRef} className="absolute inset-0 will-change-[transform,opacity]">
                <div className={cn("absolute inset-0 overflow-clip rounded-full bg-[#0a0a1c] transition-opacity duration-700", live && "opacity-0")}>
                  <Photo src={poster} alt="" className="size-full object-cover opacity-45 will-change-transform scene:hidden" />
                </div>
                <StillRing hidden={live} />
              </div>

              <div ref={readoutRef} className="absolute inset-0 flex flex-col items-center justify-center text-center will-change-transform [@media(scripting:none)]:hidden">
                <div
                  className="absolute inset-[4%] rounded-full bg-[radial-gradient(closest-side,rgb(5_5_18/0.82),rgb(5_5_18/0.66)_66%,transparent)] opacity-(--extras,1) will-change-[opacity]"
                  aria-hidden
                />
                <p className="relative text-[max(0.875rem,calc(var(--ring)*0.075))] leading-tight text-[#dfe1f0] opacity-(--extras,1) will-change-[opacity]">
                  {report ? (
                    <span className="font-semibold text-warn lg:hidden">
                      {fell(report) ? `1% low: de ${whole(report.before.low)} para ${whole(report.after.low)}` : `Travou por ${Math.round(report.ms)} ms`}
                    </span>
                  ) : null}
                  <span className={cn(report && "max-lg:hidden")}>Esta página, agora</span>
                </p>
                <Fps
                  ref={numberRef}
                  value={stats?.fps}
                  className="relative my-[calc(var(--ring)*0.05)] text-[calc(var(--ring)*0.44)] will-change-transform [text-shadow:0_2px_24px_rgb(5_5_20/0.9)] lg:text-[calc(var(--ring)*0.5)]"
                />
                <dl className="relative mb-[calc(var(--ring)*0.09)] hidden gap-[calc(var(--ring)*0.1)] text-[max(1rem,calc(var(--ring)*0.08))] leading-tight whitespace-nowrap type-data opacity-(--extras,1) will-change-[opacity] lg:flex">
                  <div className="flex gap-[0.4em]">
                    <dt className="text-[#dfe1f0]">frametime</dt>
                    <dd className="font-semibold">{decimal(stats?.ms)} ms</dd>
                  </div>
                  <div className="flex gap-[0.4em]">
                    <dt className="text-[#dfe1f0]">1% low</dt>
                    <dd className="font-semibold">{whole(stats?.low)}</dd>
                  </div>
                </dl>
                <button
                  ref={buttonRef}
                  type="button"
                  onClick={stutter}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-warn/60 bg-[#1e1408] px-3 text-sm font-semibold whitespace-nowrap text-warn opacity-(--extras,1) transition-[background-color,border-color,scale] duration-150 will-change-[opacity] hover:border-warn hover:bg-[#3a280e] active:scale-[0.97] max-lg:absolute max-lg:top-[calc(100%-1.6rem)] max-lg:ml-[calc(var(--ring)*0.2)] lg:relative lg:px-4 lg:text-[0.9375rem]"
                >
                  <Flame className="size-4 max-lg:hidden" aria-hidden />
                  Provocar um engasgo
                </button>
                <p
                  className="absolute top-[calc(100%+var(--ring)*0.36)] w-[min(27rem,40vw)] text-[0.9375rem] leading-relaxed text-pretty text-[#dfe1f0] opacity-(--extras,1) will-change-[opacity] [text-shadow:0_0_8px_var(--background)] empty:hidden max-lg:sr-only"
                  aria-live="polite"
                >
                  {report
                    ? `A página travou por ${Math.round(report.ms)} ms. A média quase não sente (${whole(report.after.average)} FPS), mas o 1% low ${fell(report) ? `foi de ${whole(report.before.low)} para` : "está em"} ${whole(report.after.low)}. É por isso que o jogo engasga com o FPS alto.`
                    : null}
                </p>
              </div>
            </div>
          </Container>
        </div>

        {/* O outro lado do anel. Sem a cena, vem logo abaixo, já montado. */}
        <div className="relative min-h-[48rem] sm:min-h-[52rem] lg:min-h-[44rem] scene:static scene:min-h-0">
          <div
            ref={posterRef}
            className="absolute inset-0 [mask-image:linear-gradient(transparent,#000_18%,#000_80%,transparent)] will-change-transform scene:z-0 scene:[mask-image:none] scene:opacity-0"
          >
            <Photo src={poster} alt="" className="size-full object-cover" />
          </div>
          <div
            ref={shadeRef}
            className="absolute inset-x-0 bottom-0 z-2 h-[26%] bg-[linear-gradient(transparent,var(--background))] will-change-[opacity] scene:opacity-0"
            aria-hidden
          />

          <div
            className="pointer-events-none absolute inset-x-0 bottom-[13.75rem] z-3 flex justify-center lg:bottom-[5%] sm:max-lg:[@media(max-height:32rem)]:bottom-4 max-lg:[@media(max-height:44rem)]:bottom-[10.75rem]"
            aria-hidden
          >
            <div ref={shipRef} className="relative w-[min(80%,26rem,calc((100svh-32.5rem)*2.2))] min-w-[13rem] will-change-transform lg:w-[44%] lg:max-w-[42rem] scene:opacity-0">
              <Photo src={ship} alt="" className="h-auto w-full" />
              <span className="race-flame left-[29.4%]" />
              <span className="race-flame left-[70.6%]" />
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 z-4">
            <Container className="flex h-full flex-col items-start justify-between pt-[calc(5.5rem+var(--stage)-100svh)] pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:flex-row lg:pt-[calc(7rem+var(--stage)-100svh)] sm:max-lg:[@media(max-height:32rem)]:flex-row">
              <PortalOverlay ref={overlayRef} fpsRef={landingRef} stats={stats} graph={inside} className="scene:opacity-0" />
              <div
                ref={endingRef}
                onFocus={reveal("end")}
                className="pointer-events-auto max-w-[27rem] rounded-2xl bg-black/70 p-4 will-change-transform max-lg:w-full sm:p-5 lg:w-[36%] lg:p-6 scene:opacity-0 sm:max-lg:[@media(max-height:32rem)]:w-[17rem]"
              >
                {ending}
              </div>
            </Container>
          </div>
        </div>
      </div>
    </div>
  );
}
