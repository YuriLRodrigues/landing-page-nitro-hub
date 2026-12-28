import { cn } from "@/lib/utils";
import { Check, Lock } from "lucide-react";

import { MockupFrame } from "./mockup-frame";

const ZONES = [
  { label: "Seguro", what: "Leitura e verificador de estabilidade", bar: "bg-ok" },
  { label: "Risco moderado", what: "Limite de energia e de clock", bar: "bg-warn" },
  { label: "Risco alto", what: "Clock do núcleo e da memória", bar: "bg-bad", locked: true },
];

const SLIDERS = [
  { label: "Núcleo", value: "+50 MHz" },
  { label: "Memória", value: "+100 MHz" },
];

export function OcRiskMockup() {
  return (
    <MockupFrame title="NITRO OC › GPU" caption="Ilustração do NITRO OC: as áreas Seguro e Risco moderado liberadas e a de Risco alto trancada até você abrir o modo avançado.">
      <ul className="space-y-5">
        {ZONES.map(({ label, what, bar, locked }) => (
          <li key={label} className="flex items-center gap-4">
            <span className={cn("h-11 w-1.5 shrink-0 rounded-full", bar)} />
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{label}</span>
              <span className="block text-[0.9375rem] text-muted-foreground">{what}</span>
            </span>
            {locked ? <Lock className="size-5 text-bad" /> : <Check className="size-5 text-ok" />}
          </li>
        ))}
      </ul>

      <div className="mt-7 space-y-5 border-t border-border pt-6 opacity-75">
        {SLIDERS.map(({ label, value }) => (
          <div key={label}>
            <p className="flex justify-between text-[0.9375rem] type-data">
              <span>{label}</span>
              <span className="font-semibold">{value}</span>
            </p>
            <div className="relative mt-3 h-2 rounded-full bg-muted">
              <span className="absolute inset-y-0 left-0 w-1/5 rounded-full bg-muted-foreground" />
              <span className="absolute top-1/2 left-1/5 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-card bg-muted-foreground" />
            </div>
          </div>
        ))}
      </div>
      <span className="mt-7 inline-flex h-12 items-center gap-2 rounded-full border border-bad/50 px-5 text-[0.9375rem] font-semibold">
        <Lock className="size-4 text-bad" />
        Abrir modo avançado
      </span>
    </MockupFrame>
  );
}
