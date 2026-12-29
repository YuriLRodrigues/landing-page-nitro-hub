/** O que pode segurar o FPS. A cor é a do trecho da partida em que aquela peça mandou no ritmo. */
export const CAUSES = [
  { name: "GPU", color: "#63b3ff" },
  { name: "CPU", color: "#9b8cff" },
  { name: "Temperatura", color: "#ffb04a" },
  { name: "Trava de FPS", color: "#7f84a3" },
] as const;

/** Três partidas de exemplo. `share`: % do tempo em que cada causa limitou o jogo, na ordem de CAUSES (soma 100). */
export const MATCHES = [
  {
    id: "gpu",
    name: "Jogo pesado em 1440p",
    share: [92, 3, 0, 5],
    verdict: "GPU no limite",
    advice: "É o normal em jogo pesado: a placa está sendo bem usada. Para mais FPS, baixe a resolução ou os gráficos, ou ligue DLSS ou FSR.",
  },
  {
    id: "cpu",
    name: "Competitivo em 1080p",
    share: [18, 71, 0, 11],
    verdict: "Gargalo de CPU",
    advice: "O processador não acompanha a placa. Feche o que roda em segundo plano, reduza distância de visão e física e confira o XMP ou EXPO da RAM.",
  },
  {
    id: "heat",
    name: "Notebook quente",
    share: [34, 3, 60, 3],
    verdict: "Limitado por temperatura",
    advice: "O calor está derrubando o clock. Confira a ventilação, a poeira e a pasta térmica antes de pensar em trocar peça.",
  },
] as const;

export type Slice = { cause: number; height: number; /** Posição na partida e posição depois de juntar por causa. */ at: number; sorted: number };

/** Sorteio sempre igual, para o servidor e o navegador desenharem a mesma partida. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Os 100 pedacinhos de uma partida, na ordem em que aconteceram, com a posição de cada um depois de juntar por causa. */
export function slicesOf(match: number): Slice[] {
  const { share } = MATCHES[match] ?? MATCHES[0];
  const next = random(77 + match * 31);
  const left: number[] = [...share];
  const order: number[] = [];
  let cause = share.indexOf(Math.max(...share) as never);
  while (order.length < 100) {
    // As causas vêm em rajadas, como no jogo, e não uma a uma.
    if ((left[cause] ?? 0) === 0 || next() < 0.3) {
      let pick = next() * (100 - order.length);
      cause = left.findIndex((n) => (pick -= n) < 0);
    }
    if (cause >= 0 && (left[cause] ?? 0) > 0) {
      left[cause] = (left[cause] ?? 0) - 1;
      order.push(cause);
    } else {
      cause = left.findIndex((n) => n > 0);
    }
  }
  const starts = share.map((_, i) => share.slice(0, i).reduce<number>((a, b) => a + b, 0));
  const used = share.map(() => 0);
  return order.map((c, at) => {
    const spike = c === 1 || c === 2 ? (next() < 0.35 ? 0.45 : 0.12) : 0;
    const height = Math.min(1, 0.34 + next() * 0.12 + spike * (0.6 + next() * 0.6));
    const place = used[c] ?? 0;
    used[c] = place + 1;
    return { cause: c, height: Math.round(height * 100) / 100, at, sorted: (starts[c] ?? 0) + place };
  });
}
