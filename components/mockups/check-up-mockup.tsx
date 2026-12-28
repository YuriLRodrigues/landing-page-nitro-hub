import { MockupFrame } from "./mockup-frame";

const ITEMS = [
  { name: "Espaço em disco", detail: "C: com 212 GB livres", ok: true },
  { name: "Saúde dos SSDs", detail: "S.M.A.R.T. sem avisos", ok: true },
  { name: "Driver de vídeo", detail: "Saiu uma versão mais nova", action: "Atualizar", ok: false },
  { name: "Inicialização", detail: "9 programas abrem com o Windows", action: "Revisar", ok: false },
  { name: "Ponto de restauração", detail: "Criado há 3 dias", ok: true },
];

const SCORE = 82;

/** Nota do check-up e os itens conferidos. */
export function CheckUpMockup() {
  return (
    <MockupFrame title="NITRO HUB › Check-up" caption="Ilustração do check-up: nota de 0 a 100 e, em cada item, o motivo e o botão que leva à correção.">
      <div className="flex items-center gap-6">
        <svg viewBox="0 0 120 120" className="size-32 shrink-0 -rotate-90 sm:size-40">
          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--muted)" strokeWidth="13" pathLength={60} strokeDasharray="0.55 0.45" />
          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--flame)" strokeWidth="13" pathLength={60} strokeDasharray={dashes(SCORE)} />
        </svg>
        <div>
          <p className="text-6xl leading-none font-extrabold tracking-[-0.05em] font-stretch-expanded sm:text-7xl">{SCORE}</p>
          <p className="mt-2 text-lg font-bold">Bom</p>
          <p className="text-[0.9375rem] text-muted-foreground">2 itens pedem atenção</p>
        </div>
      </div>
      <ul className="mt-7">
        {ITEMS.map(({ name, detail, action, ok }) => (
          <li key={name} className="flex items-center gap-3 border-t border-border py-3">
            <span className={ok ? "size-2.5 shrink-0 rounded-full bg-ok" : "size-2.5 shrink-0 rounded-full bg-warn"} />
            <span className="min-w-0 flex-1">
              <span className="block text-[0.9375rem] font-semibold">{name}</span>
              <span className="block text-sm text-muted-foreground">{detail}</span>
            </span>
            {action ? <span className="rounded-full bg-warn/15 px-3.5 py-1.5 text-sm font-semibold text-warn">{action}</span> : null}
          </li>
        ))}
      </ul>
    </MockupFrame>
  );
}

/** Traços do anel até a nota: 60 marcas na volta inteira, as mesmas do fundo. */
function dashes(score: number) {
  const lit = Math.round((score / 100) * 60);
  return `${"0.55 0.45 ".repeat(lit)}0 ${60 - lit}`;
}
