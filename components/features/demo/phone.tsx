import type { ReactNode } from "react";

/** Celular desenhado em CSS, para o painel e o espelhamento. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[18.5rem] rounded-[2.75rem] border-[7px] border-[#26263c] bg-background p-4 pt-3 shadow-[0_40px_80px_-40px_#000,0_0_0_1px_var(--border)]">
      <div className="mx-auto h-4.5 w-20 rounded-full bg-[#26263c]" aria-hidden />
      <div className="mt-4 h-[24.5rem]">{children}</div>
    </div>
  );
}

const SIZE = 21;
const finder = (x: number, y: number) =>
  [
    [0, 0],
    [SIZE - 7, 0],
    [0, SIZE - 7],
  ].some(([a = 0, b = 0]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7);

/** Desenho no jeito de um QR code. Não é um código de verdade: não leva a lugar nenhum. `seed` muda o desenho. */
export function FakeQr({ seed, className }: { seed: number; className?: string }) {
  const cells: string[] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (!finder(x, y) && ((x * 73 + y * 151 + x * y * 31 + seed * 97) % 101) % 2 === 0) {
        cells.push(`M${x} ${y}h1v1h-1z`);
      }
    }
  }
  return (
    <svg viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`} className={className} shapeRendering="crispEdges" aria-hidden>
      <path d={`M-2-2h${SIZE + 4}v${SIZE + 4}h-${SIZE + 4}z`} fill="#fff" />
      <path d={cells.join("")} fill="#14142a" />
      {[
        [0, 0],
        [SIZE - 7, 0],
        [0, SIZE - 7],
      ].map(([x = 0, y = 0]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`} fill="#14142a" fillRule="evenodd" />
      ))}
    </svg>
  );
}
