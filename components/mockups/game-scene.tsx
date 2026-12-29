/** Semente fixa: a cena sai sempre igual (no servidor e no navegador). */
function seeded(i: number) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Ponto de fuga da estrada: tudo o que corre (faixas, luzes, rastros) sai daqui. */
const VANISH = { x: 92, y: 45 };

/** Ponto na reta que sai do ponto de fuga, a `t` do caminho (0 = longe, 1 = perto). */
function along(x: number, y: number, t: number) {
  return `${(VANISH.x + (x - VANISH.x) * t).toFixed(2)} ${(VANISH.y + (y - VANISH.y) * t).toFixed(2)}`;
}

/** Trechos cada vez maiores conforme chegam perto, como a perspectiva pede. */
const DEPTHS = [0.05, 0.09, 0.15, 0.24, 0.37, 0.56, 0.84, 1.25];

const lane = (x: number) => DEPTHS.map((t) => `M${along(x - 1.6, 100, t)}L${along(x + 1.6, 100, t)}L${along(x + 1.6, 100, t * 1.28)}L${along(x - 1.6, 100, t * 1.28)}Z`).join("");
const lanes = lane(56) + lane(128);

const BUILDINGS = Array.from({ length: 34 }, (_, i) => ({ x: i * 5 - 4 + seeded(i) * 2, height: 4 + seeded(i + 50) ** 2 * 20, width: 3 + seeded(i + 9) * 2.6 }));
const buildings = BUILDINGS.map(({ x, height, width }) => `M${x.toFixed(1)} 46V${(46 - height).toFixed(1)}h${width.toFixed(1)}V46Z`).join("");

/** Janelas acesas: só dentro dos prédios, numa grade. */
const windows = BUILDINGS.flatMap(({ x, height, width }, i) => {
  const lit: string[] = [];
  for (let row = 1.2; row < height - 1.5; row += 1.5) {
    for (let col = 0.6; col < width - 0.9; col += 1.1) {
      if (seeded(i * 97 + row * 31 + col * 7) > 0.68) {
        lit.push(`M${(x + col).toFixed(1)} ${(46 - height + row).toFixed(1)}h.5`);
      }
    }
  }
  return lit;
}).join("");

/** Rastros de luz dos dois lados da pista. */
const streaks = Array.from({ length: 26 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const x = VANISH.x + side * (85 + seeded(i + 11) * 90);
  const y = 28 + seeded(i + 21) * 52;
  const from = 0.28 + seeded(i + 31) * 0.5;
  return `M${along(x, y, from)}L${along(x, y, from + 0.1 + seeded(i + 41) * 0.22)}`;
});

/**
 * Cena do "jogo" atrás do overlay: um carro na estrada à noite, soltando nitro. Desenho próprio, só decoração.
 */
export function GameScene() {
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070814" />
          <stop offset="0.6" stopColor="#1b1b4a" />
          <stop offset="1" stopColor="#5b4bd0" />
        </linearGradient>
        <linearGradient id="scene-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3780" />
          <stop offset="0.22" stopColor="#1a1b36" />
          <stop offset="1" stopColor="#0b0c18" />
        </linearGradient>
        <radialGradient id="scene-glow">
          <stop offset="0" stopColor="#a9b6ff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#6d5dfa" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="scene-nitro">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.22" stopColor="#cbe9ff" />
          <stop offset="0.5" stopColor="#4aa5ff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#5a48ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="scene-tail">
          <stop offset="0" stopColor="#ff4d64" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ff4d64" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="scene-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a86d8" />
          <stop offset="0.28" stopColor="#3a386f" />
          <stop offset="1" stopColor="#12121f" />
        </linearGradient>
      </defs>

      <rect width="160" height="47" fill="url(#scene-sky)" />
      <path d={buildings} fill="#12122c" />
      <path d={windows} stroke="#ffd79a" strokeWidth="0.45" opacity="0.7" />
      <rect y="45.5" width="160" height="55" fill="#0a0a16" />
      <path d={`M${VANISH.x - 1.5} 45.5L-60 100H250L${VANISH.x + 1.5} 45.5Z`} fill="url(#scene-road)" />
      <ellipse cx={VANISH.x} cy="45" rx="46" ry="11" fill="url(#scene-glow)" />
      <path d={lanes} fill="#dfe4ff" opacity="0.55" />
      <g strokeWidth="0.5" strokeLinecap="round">
        {streaks.map((d, i) => (
          <path key={d} d={d} stroke={i % 3 === 0 ? "#ffcf8a" : "#8fb8ff"} opacity={(0.35 + seeded(i) * 0.4).toFixed(2)} />
        ))}
      </g>

      <g transform="translate(92 67)">
        <ellipse cy="9.6" rx="21" ry="2.6" fill="#000" opacity="0.65" />
        <ellipse cy="12.5" rx="19" ry="5" fill="url(#scene-nitro)" opacity="0.35" />
        <path d="M-15.6 3h5.2v7h-4.4q-.8 0-.8-1zM15.6 3h-5.2v7h4.4q.8 0 .8-1z" fill="#05050b" />
        <path
          d="M-17 5.4Q-18-1-15.4-3.2L-12-4.6Q-9.8-11-6.6-11.8Q0-12.8 6.6-11.8Q9.8-11 12-4.6L15.4-3.2Q18-1 17 5.4Q16.6 7.4 14.6 7.4H-14.6Q-16.6 7.4-17 5.4Z"
          fill="url(#scene-body)"
        />
        <path d="M-9.9-4.8Q-8.2-9.8-6-10.4Q0-11.2 6-10.4Q8.2-9.8 9.9-4.8Z" fill="#0b0c1c" />
        <path d="M-7.4-6.2Q-6.4-9.2-5-9.6Q-1-10.2 1.6-10L-2.4-6.2Z" fill="#8fa3ff" opacity="0.22" />
        <path d="M-15.2-6.4H15.2V-5.2H-15.2ZM-10-5.2h1.2v2h-1.2zM8.8-5.2h1.2v2h-1.2z" fill="#0c0c18" />
        <ellipse cx="-11.5" cy="-0.6" rx="8" ry="4" fill="url(#scene-tail)" />
        <ellipse cx="11.5" cy="-0.6" rx="8" ry="4" fill="url(#scene-tail)" />
        <path d="M-15.8-1.4H-6.4L-7.2.2H-15.9ZM15.8-1.4H6.4L7.2.2H15.9Z" fill="#ff5a70" />
        <path d="M-15.2-1H-7.4M15.2-1H7.4" stroke="#ffd5da" strokeWidth="0.35" />
        <path d="M-12.4 3.4H12.4L10.8 7.4H-10.8Z" fill="#07070f" />
        <circle cx="-7" cy="5.6" r="1.5" fill="#cbe9ff" />
        <circle cx="7" cy="5.6" r="1.5" fill="#cbe9ff" />
        <ellipse cx="-7.4" cy="7.4" rx="4.6" ry="6.2" fill="url(#scene-nitro)" />
        <ellipse cx="7.4" cy="7.4" rx="4.6" ry="6.2" fill="url(#scene-nitro)" />
      </g>
    </svg>
  );
}
