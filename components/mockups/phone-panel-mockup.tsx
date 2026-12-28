import { TriangleAlert, Wifi } from "lucide-react";

const CARDS = [
  { label: "CPU", value: "71 °C", detail: "41% de uso", fill: 0.41 },
  { label: "GPU", value: "64 °C", detail: "97% de uso", fill: 0.97 },
  { label: "RAM", value: "14,2 GB", detail: "de 32 GB", fill: 0.44 },
  { label: "VRAM", value: "7,8 GB", detail: "de 12 GB", fill: 0.65 },
];

/** Celular com o painel do NITRO HUB e um alerta chegando por baixo. Desenho em HTML/CSS; a legenda descreve o conteúdo. */
export function PhonePanelMockup() {
  return (
    <figure className="min-w-0">
      <div className="relative mx-auto w-full max-w-[23rem] pb-10" aria-hidden>
        <div className="absolute inset-x-0 top-1/4 -z-10 h-1/2 rounded-full bg-primary/35 blur-[90px]" />
        <div className="mx-auto w-[18rem] rounded-[3rem] border-[7px] border-[#23233a] bg-background p-4 pb-5 shadow-[0_50px_90px_-40px_#000,inset_0_0_0_1px_var(--border)]">
          <div className="mx-auto h-5 w-20 rounded-full bg-[#23233a]" />
          <div className="mt-5 flex items-center justify-between">
            <span className="font-wordmark text-sm font-semibold tracking-[0.06em]">NITRO HUB</span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Wifi className="size-3.5 text-ok" />
              rede de casa
            </span>
          </div>

          <p className="mt-5 flex items-end gap-2">
            <span className="text-[5.2rem] leading-[0.78] font-extrabold tracking-[-0.035em] font-stretch-expanded">144</span>
            <span className="font-bold text-primary-soft">FPS</span>
          </p>
          <p className="mt-4 flex justify-between text-sm text-muted-foreground type-data">
            <span>1% low 118</span>
            <span>frametime 6,9 ms</span>
          </p>

          <ul className="mt-5 space-y-3.5 border-t border-border pt-4">
            {CARDS.map(({ label, value, detail, fill }) => (
              <li key={label} className="type-data">
                <p className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-bold">{label}</span>
                  <span className="ml-auto text-muted-foreground">{detail}</span>
                  <span className="w-14 text-right text-base font-bold">{value}</span>
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full origin-left rounded-full bg-[linear-gradient(90deg,var(--primary-strong),var(--flame))]" style={{ transform: `scaleX(${fill})` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="absolute right-0 bottom-0 flex max-w-[15rem] items-start gap-3 rounded-2xl border border-warn/40 bg-[#231c14] p-3.5 shadow-[0_20px_40px_#000a]">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warn" />
          <p className="text-sm leading-snug">
            <span className="block font-bold text-warn">Alerta do PC</span>
            GPU reduzindo o clock pela temperatura
          </p>
        </div>
      </div>
      <figcaption className="relative mx-auto mt-4 max-w-[23rem] text-sm leading-relaxed text-muted-foreground">
        Ilustração do painel no celular, com números de exemplo: FPS, temperaturas, uso e um alerta de temperatura.
      </figcaption>
    </figure>
  );
}
