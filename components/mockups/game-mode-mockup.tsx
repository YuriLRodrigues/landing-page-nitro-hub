import { Undo2 } from "lucide-react";

import { MockupFrame } from "./mockup-frame";

const CHANGES = ["Resolução esticada", "Alto desempenho", "Fecha 6 programas"];

export function GameModeMockup() {
  return (
    <MockupFrame title="NITRO JOGOS › Modo jogo" caption="Ilustração do Modo jogo: o jogo com o tempo jogado, o que ele muda no PC e o botão JOGAR.">
      <div className="flex gap-5">
        <div className="grid aspect-[3/4] w-24 shrink-0 place-items-end rounded-2xl bg-[linear-gradient(160deg,#4c3fb0,#1b1736_60%,#0d0b16)] p-3 sm:w-28">
          <span className="text-3xl leading-none font-extrabold tracking-[-0.05em] font-stretch-expanded">CS2</span>
        </div>
        <div className="min-w-0">
          <p className="text-xl type-title">Counter-Strike 2</p>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground type-data">312 h jogadas</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {CHANGES.map((change) => (
              <li key={change} className="rounded-full bg-flame/12 px-3 py-1 text-sm font-medium text-flame-core">
                {change}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="inline-flex h-12 items-center rounded-full bg-primary-strong px-8 font-extrabold text-white font-stretch-expanded">JOGAR</span>
        <span className="inline-flex h-12 items-center rounded-full border border-border px-5 text-[0.9375rem] font-semibold text-muted-foreground">Só abrir o jogo</span>
      </div>

      <p className="mt-6 flex items-start gap-3 border-t border-border pt-5 text-[0.9375rem] leading-relaxed text-muted-foreground">
        <Undo2 className="mt-0.5 size-5 shrink-0 text-ok" />
        Quando o jogo fecha, telas, resolução e energia voltam ao normal.
      </p>
    </MockupFrame>
  );
}
