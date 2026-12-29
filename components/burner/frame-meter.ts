/** Quantas chamas tem o anel: uma volta completa são os últimos 180 frames. */
export const SLOTS = 180;
/** Janela das médias: os últimos 5 segundos, em até 1.500 frames (cabe um monitor de 300 Hz). */
const WINDOW_MS = 5000;
const WINDOW = 1500;
/** Engasgo: um frame bem mais lento que o típico. A chama dele fica acesa por mais tempo, para dar para ver. */
const LATE_RATIO = 2.5;
/** Num monitor de 240 Hz, um frame de 10 ms ainda é liso: o típico conta como 120 FPS, no mínimo. */
export const SMOOTH_MS = 1000 / 120;
const LATE_HOLD_MS = 4000;
/** Pausa maior que isso é aba trocada ou PC dormindo, não um engasgo. */
const MAX_DELTA_MS = 1000;

export type FrameStats = {
  /** FPS do último segundo. */
  fps: number;
  /** Tempo do frame típico, em ms. */
  ms: number;
  /** FPS médio da janela inteira. */
  average: number;
  /** FPS da média do 1% de frames mais lentos da janela. */
  low: number;
};

/**
 * Mede de verdade os frames que o navegador desenha, pelo intervalo entre chamadas do requestAnimationFrame. É a mesma
 * conta do overlay (FPS, frametime, 1% low), só que da página: o navegador não passa da taxa do monitor.
 */
export class FrameMeter {
  /** Frametime de cada chama, em ms (0 = ainda sem frame). */
  readonly slots = new Float32Array(SLOTS);
  /** Próxima chama a acender. */
  head = 0;
  /** Frames medidos desde que a página abriu. */
  total = 0;
  /** Frame típico: referência para dizer o que é engasgo. */
  typical = 1000 / 60;

  private readonly heldUntil = new Float64Array(SLOTS);
  private readonly history = new Float32Array(WINDOW);
  private count = 0;
  private last = 0;

  /** Recebe o horário de um frame. Devolve o frametime, ou 0 no primeiro frame depois de uma pausa. */
  push(now: number): number {
    const delta = now - this.last;
    const valid = this.last > 0 && delta > 0 && delta < MAX_DELTA_MS;
    this.last = now;
    if (!valid) {
      return 0;
    }
    this.slots[this.head] = delta;
    this.heldUntil[this.head] = delta > Math.max(this.typical, SMOOTH_MS) * LATE_RATIO ? now + LATE_HOLD_MS : 0;
    let steps = 0;
    do {
      this.head = (this.head + 1) % SLOTS;
      steps++;
    } while ((this.heldUntil[this.head] ?? 0) > now && steps < SLOTS);
    this.history[this.count % WINDOW] = delta;
    this.count++;
    this.total++;
    return delta;
  }

  /** Esquece o horário do último frame: chamar ao pausar, para a pausa não contar como engasgo. */
  pause() {
    this.last = 0;
  }

  /** Recomeça as médias e apaga as chamas atrasadas. Chamar quando a página termina de abrir: carregar não é jogar. */
  restart() {
    this.count = 0;
    this.heldUntil.fill(0);
  }

  stats(): FrameStats | null {
    const recent: number[] = [];
    let total = 0;
    let lastSecondMs = 0;
    let lastSecondFrames = 0;
    while (recent.length < Math.min(this.count, WINDOW) && total < WINDOW_MS) {
      const ms = this.history[(this.count - 1 - recent.length) % WINDOW] ?? 0;
      recent.push(ms);
      total += ms;
      if (lastSecondMs < 1000) {
        lastSecondMs += ms;
        lastSecondFrames++;
      }
    }
    const size = recent.length;
    if (size < 20) {
      return null;
    }
    const sorted = Float32Array.from(recent).sort();
    const worst = sorted.subarray(size - Math.max(1, Math.round(size / 100)));
    this.typical = sorted[size >> 1] ?? this.typical;

    return {
      fps: (lastSecondFrames * 1000) / lastSecondMs,
      ms: this.typical,
      average: (size * 1000) / total,
      low: (worst.length * 1000) / sum(worst),
    };
  }
}

function sum(values: Float32Array) {
  return values.reduce((a, b) => a + b, 0);
}

/** Um medidor só para a página: o anel do topo acende com ele e o fechamento mostra quantos frames ele contou. */
export const frameMeter = new FrameMeter();
