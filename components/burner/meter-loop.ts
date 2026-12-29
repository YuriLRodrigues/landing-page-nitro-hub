import { frameMeter, type FrameStats, SLOTS } from "./frame-meter";

type Listener = { frame?: (now: number) => void; stats?: (stats: FrameStats) => void };

/** Até aqui a página ainda está abrindo, em ms: esses engasgos não entram na média. */
const WARM_UP_MS = 1500;

const listeners = new Set<Listener>();
let raf = 0;
let warm = false;
let lastStats = 0;
let measured = 0;
let still: MediaQueryList | undefined;

/** O pior frame desde que alguém zerou: usado pelo botão que provoca um engasgo. */
export const worst = { ms: 0 };

function tick(now: number) {
  raf = requestAnimationFrame(tick);
  worst.ms = Math.max(worst.ms, frameMeter.push(now));
  measured++;
  if (!warm && now > WARM_UP_MS) {
    warm = true;
    frameMeter.restart();
  }
  // Com "reduzir movimento", mede em silêncio por uma volta e mostra o resultado parado.
  if (still?.matches && measured > SLOTS) {
    stop();
  }
  const publish = now - lastStats > 250 || !raf;
  const stats = publish ? frameMeter.stats() : null;
  if (publish) {
    lastStats = now;
  }
  for (const listener of listeners) {
    if (!still?.matches || !raf) {
      listener.frame?.(now);
    }
    if (stats && (!still?.matches || !raf)) {
      listener.stats?.(stats);
    }
  }
}

function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
  measured = 0;
  frameMeter.pause();
}

function update() {
  if (listeners.size > 0 && document.visibilityState === "visible") {
    raf ||= requestAnimationFrame(tick);
  } else {
    stop();
  }
}

/** Mede de novo: para o "reduzir movimento", em que o laço já parou. */
export const measureAgain = update;

/** Um laço só mede os frames da página. Ele roda enquanto alguém escuta e a aba está visível. */
export function listenToFrames(listener: Listener): () => void {
  if (!still) {
    still = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.addEventListener("visibilitychange", update);
  }
  listeners.add(listener);
  update();
  return () => {
    listeners.delete(listener);
    update();
  };
}
