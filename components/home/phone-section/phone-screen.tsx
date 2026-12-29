/** Cantos da tela do celular na imagem, em pixels (1500 × 1240): vêm da câmera 3D que gerou `assets/celular.webp`. */
const CORNERS = { topLeft: [577.9, 176.3], topRight: [961.4, 143.8], bottomLeft: [585.1, 1029.8], bottomRight: [979.8, 1031.7] } as const;
/** Tamanho em que a tela é desenhada antes de encaixar. */
const W = 300;
const H = 652;

/** A perspectiva é leve: a média dos lados opostos encaixa a tela com sobra de menos de 1%, escondida pela borda preta. */
const { topLeft, topRight, bottomLeft, bottomRight } = CORNERS;
const across = [0, 1].map((i) => ((topRight[i] ?? 0) - (topLeft[i] ?? 0) + (bottomRight[i] ?? 0) - (bottomLeft[i] ?? 0)) / 2 / W);
const down = [0, 1].map((i) => ((bottomLeft[i] ?? 0) - (topLeft[i] ?? 0) + (bottomRight[i] ?? 0) - (topRight[i] ?? 0)) / 2 / H);
const center = [0, 1].map((i) => ((topLeft[i] ?? 0) + (topRight[i] ?? 0) + (bottomLeft[i] ?? 0) + (bottomRight[i] ?? 0)) / 4);
const MATRIX = [...across, ...down, ...[0, 1].map((i) => (center[i] ?? 0) - ((across[i] ?? 0) * W + (down[i] ?? 0) * H) / 2)].map((n) => n.toFixed(4)).join(" ");

const ROWS = [
  { label: "CPU", value: "71 °C", detail: "41% de uso", fill: 0.41 },
  { label: "GPU", value: "64 °C", detail: "97% de uso", fill: 0.97 },
  { label: "RAM", value: "14,2 GB", detail: "de 32 GB", fill: 0.44 },
  { label: "VRAM", value: "7,8 GB", detail: "de 12 GB", fill: 0.65 },
];

/** Frametime de exemplo: a segunda metade repete a primeira, para a linha correr sem emenda. */
const TRACE = Array.from({ length: 61 }, (_, i) => {
  const n = i % 30;
  const ms = 8 + Math.sin(n * 2.1) * 1.6 + (n === 11 ? 22 : 0) + (n === 23 ? 12 : 0);
  return `${(i * 260) / 30},${(44 - ms).toFixed(1)}`;
}).join(" ");

/** O painel do celular, desenhado em SVG para acompanhar o tamanho da imagem sem JavaScript. */
export function PhoneScreen() {
  return (
    <svg viewBox="0 0 1500 1240" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="phone-bar" x1="0" x2="1">
          <stop offset="0" stopColor="#6150f0" />
          <stop offset="1" stopColor="#63b3ff" />
        </linearGradient>
        <clipPath id="phone-clip">
          <rect width={W} height={H} rx="26" />
        </clipPath>
        <clipPath id="phone-graph">
          <rect x="20" y="196" width="260" height="50" />
        </clipPath>
      </defs>
      <g transform={`matrix(${MATRIX})`} clipPath="url(#phone-clip)" className="fill-white">
        <rect width={W} height={H} className="fill-[#0a0a16]" />
        <circle cx="150" cy="18" r="6" className="fill-black" />
        <text x="20" y="56" fontSize="15" className="font-wordmark font-semibold tracking-[0.06em]">
          NITRO HUB
        </text>
        <circle cx="184" cy="51" r="4" className="animate-beat fill-ok" />
        <text x="194" y="56" fontSize="13" className="fill-muted-foreground">
          rede de casa
        </text>
        <text x="16" y="146" fontSize="94" className="font-extrabold tracking-[-0.04em] font-stretch-expanded">
          144
        </text>
        <text x="236" y="146" fontSize="17" className="fill-primary-soft font-bold font-stretch-expanded">
          FPS
        </text>
        <text x="20" y="176" fontSize="14" className="fill-muted-foreground type-data">
          1% low 118
        </text>
        <text x="280" y="176" fontSize="14" textAnchor="end" className="fill-muted-foreground type-data">
          frametime 6,9 ms
        </text>
        <g clipPath="url(#phone-graph)">
          <g transform="translate(20 200)">
            <polyline points={TRACE} fill="none" stroke="#63b3ff" strokeWidth="2" strokeLinejoin="round" className="animate-phone-trace" />
          </g>
        </g>
        {ROWS.map(({ label, value, detail, fill }, index) => (
          <g key={label} transform={`translate(20 ${294 + index * 66})`} className="type-data">
            <text fontSize="16" className="font-bold">
              {label}
            </text>
            <text x="176" fontSize="14" textAnchor="end" className="fill-muted-foreground">
              {detail}
            </text>
            <text x="260" fontSize="19" textAnchor="end" className="font-bold">
              {value}
            </text>
            <rect y="12" width="260" height="7" rx="3.5" className="fill-muted" />
            <rect y="12" width={260 * fill} height="7" rx="3.5" fill="url(#phone-bar)" className="animate-phone-bar" style={{ animationDelay: `${index * -0.7}s` }} />
          </g>
        ))}
        <g className="animate-phone-alert">
          <rect x="12" y={H - 100} width="276" height="82" rx="20" className="fill-[#33260f]" />
          <circle cx="38" cy={H - 70} r="8" className="fill-warn" />
          <text x="56" y={H - 65} fontSize="15" className="fill-warn font-bold">
            Alerta do PC
          </text>
          <text x="26" y={H - 36} fontSize="13.5">
            GPU baixou o clock pela temperatura
          </text>
        </g>
      </g>
    </svg>
  );
}
