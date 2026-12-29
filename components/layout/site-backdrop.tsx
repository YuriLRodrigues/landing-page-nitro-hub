import styles from "./site-backdrop.module.css";

const WIDTH = 1600;

/** Um trecho de frametime que emenda nele mesmo: calmo, com um pico aqui e ali. */
function wave(y: number, height: number, turns: number, shift: number) {
  const points = Array.from({ length: 81 }, (_, i) => {
    const t = (i / 80) * Math.PI * 2;
    const calm = Math.sin(t * turns + shift) * 0.55 + Math.sin(t * (turns + 2) + shift * 2) * 0.3;
    const peak = Math.max(0, Math.cos(t - shift)) ** 60;
    return `${((i / 80) * WIDTH).toFixed(0)} ${(y - (calm + peak * 1.9) * height).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

const LINES = [
  { d: wave(150, 16, 2, 0.6), className: styles.slow },
  { d: wave(330, 24, 3, 2.4), className: styles.mid },
  { d: wave(520, 18, 2, 4.4), className: styles.slow },
  { d: wave(700, 26, 3, 5.4), className: styles.mid },
];

/**
 * O fundo de todas as páginas: duas luzes que passeiam devagar e linhas de frametime correndo. Só anima `transform`, que a
 * placa de vídeo move sem redesenhar; com "reduzir movimento", fica parado.
 */
export function SiteBackdrop() {
  return (
    <div className={styles.backdrop} aria-hidden>
      <div className={`${styles.light} ${styles.violet}`} />
      <div className={`${styles.light} ${styles.blue}`} />
      <div className={styles.lines}>
        {LINES.map(({ d, className }) => (
          <svg key={d} className={className} viewBox={`0 0 ${WIDTH * 2} 800`} preserveAspectRatio="none">
            <path d={d} />
            <path d={d} transform={`translate(${WIDTH})`} />
          </svg>
        ))}
      </div>
    </div>
  );
}
