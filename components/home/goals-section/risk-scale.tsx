import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

const LEVELS = [
  { name: "Seguro", what: "Leitura e verificador de estabilidade", color: "bg-ok", width: "w-1/3" },
  { name: "Risco moderado", what: "Limite de energia e de clock", color: "bg-warn", width: "w-2/3" },
  { name: "Risco alto", what: "Clock do núcleo e da memória. Só abre depois de você confirmar que entende os riscos", color: "bg-bad", width: "w-full", locked: true },
];

/** As três áreas do overclock, da mais segura à mais arriscada. */
export function RiskScale() {
  return (
    <div>
      <h4 className="text-xl type-title sm:text-2xl">Overclock com o risco à vista</h4>
      <p className="mt-3 max-w-lg leading-relaxed text-pretty text-muted-foreground">
        Para placas NVIDIA. Cada área diz quanto risco tem, e o ajuste vale só até reiniciar o PC, a não ser que você peça para manter.
      </p>
      <ul className="mt-7 space-y-6">
        {LEVELS.map(({ name, what, color, width, locked }) => (
          <li key={name}>
            <div className={cn("h-2 rounded-full", color, width)} aria-hidden />
            <p className="mt-3 flex items-center gap-2 font-bold">
              {name}
              {locked ? <Lock className="size-4 text-bad" aria-label="trancado" /> : null}
            </p>
            <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-muted-foreground">{what}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
