import type { ComponentPropsWithoutRef, CSSProperties, ReactNode, Ref } from "react";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

import styles from "./slider.module.css";

export type Tone = "ok" | "warn" | "bad";

type DemoWindowProps = {
  ref?: Ref<HTMLElement>;
  /** Onde fica no app, como "NITRO HUB › Check-up". */
  path: string;
  caption: string;
  /** Coluna da esquerda: o número grande e os botões. */
  aside: ReactNode;
  children: ReactNode;
};

/** A moldura das demonstrações: leitura grande e botões à esquerda, o que acontece à direita. */
export function DemoWindow({ ref, path, caption, aside, children }: DemoWindowProps) {
  return (
    <figure ref={ref} className="min-w-0">
      <div className="@container overflow-clip rounded-3xl glass sm:rounded-4xl">
        <p className="border-b border-border px-5 py-3.5 text-sm font-semibold text-muted-foreground sm:px-8">{path}</p>
        <div className="grid @4xl:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
          <div className="max-@4xl:border-b flex min-w-0 flex-col justify-between gap-7 border-border p-5 sm:p-8">{aside}</div>
          <div className="min-w-0 p-5 sm:p-8">{children}</div>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

/** O número que resume a demonstração. O texto embaixo avisa os leitores de tela quando muda. */
export function Readout({ value, unit, tone, text }: { value: string; unit?: string; tone?: Tone; text: string }) {
  return (
    <div>
      <p
        className={cn(
          "flex flex-wrap items-baseline gap-x-[0.12em] type-display leading-[0.86]",
          value.length > 4 ? "text-[clamp(3.25rem,14cqw,6rem)]" : "text-[clamp(3.75rem,17cqw,8.5rem)]",
          toneText(tone),
        )}
      >
        {value}
        {unit ? <span className="text-[0.3em] tracking-normal">{unit}</span> : null}
      </p>
      <p className="mt-4 max-w-sm text-lg leading-snug text-pretty text-muted-foreground" aria-live="polite">
        {text}
      </p>
    </div>
  );
}

export function toneText(tone?: Tone) {
  return tone === "bad" ? "text-bad" : tone === "warn" ? "text-warn" : tone === "ok" ? "text-ok" : undefined;
}

export function DemoButton({ quiet, className, ...props }: ComponentPropsWithoutRef<"button"> & { quiet?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border px-6 text-[0.9375rem] font-bold font-stretch-semi-expanded transition-[background-color,border-color,scale,opacity] duration-200 active:scale-[0.97] disabled:cursor-default disabled:opacity-50 disabled:active:scale-100",
        quiet ? "border-foreground/20 hover:border-flame/60 hover:bg-flame/10" : "border-white/15 bg-primary-strong text-white hover:bg-[#6d5dfa]",
        className,
      )}
      {...props}
    />
  );
}

/** Abas de uma demonstração: botões com `aria-pressed`, que funcionam com Tab e Enter. */
export function Picker({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (index: number) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          aria-pressed={index === value}
          onClick={() => onChange(index)}
          className={cn(
            "min-h-11 cursor-pointer rounded-full px-4.5 text-[0.9375rem] font-semibold transition-colors",
            index === value ? "bg-foreground text-background" : "bg-foreground/8 text-foreground/85 hover:bg-foreground/15",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/** Interruptor ou caixa de marcar, com a linha inteira clicável. */
export function ToggleRow({ kind, checked, onChange, children }: { kind: "switch" | "check"; checked: boolean; onChange: (next: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-4 rounded-xl px-3 py-2.5 transition-colors hover:bg-foreground/5 has-focus-visible:outline-2 has-focus-visible:outline-ring">
      <span className="min-w-0 flex-1">{children}</span>
      <input type="checkbox" role={kind === "switch" ? "switch" : undefined} checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      {kind === "switch" ? (
        <span className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200", checked ? "bg-primary-strong" : "bg-foreground/20")} aria-hidden>
          <span className={cn("absolute top-1 left-1 size-5 rounded-full bg-white transition-transform duration-200 ease-ui", checked && "translate-x-5")} />
        </span>
      ) : (
        <span
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-lg border-2 transition-colors duration-200",
            checked ? "border-primary-strong bg-primary-strong" : "border-foreground/40",
          )}
          aria-hidden
        >
          <Check className={cn("size-4.5 text-white transition-[opacity,scale] duration-200", checked ? "scale-100 opacity-100" : "scale-50 opacity-0")} strokeWidth={3} />
        </span>
      )}
    </label>
  );
}

type SliderProps = { label: string; value: number; min: number; max: number; step?: number; output: string; disabled?: boolean; onChange: (value: number) => void };

export function Slider({ label, value, min, max, step = 1, output, disabled, onChange }: SliderProps) {
  return (
    <label className={cn("block transition-opacity duration-300", disabled && "opacity-55")}>
      <span className="flex items-baseline justify-between gap-4">
        <span className="font-semibold">{label}</span>
        <span className="text-lg font-bold type-data">{output}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={output}
        onChange={(event) => onChange(Number(event.target.value))}
        className={cn(styles.range, "mt-1 h-11 w-full cursor-pointer disabled:cursor-not-allowed")}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </label>
  );
}

/** Linha de uma série de 0 a 1 (0 embaixo), com a área preenchida e, se houver, a linha do limite. */
export function Trace({ id, points, limit, tone, className }: { id: string; points: number[]; limit?: number; tone?: Tone; className?: string }) {
  const color = tone === "warn" ? "var(--warn)" : tone === "bad" ? "var(--bad)" : "var(--flame)";
  const y = (value: number) => (100 - Math.min(1, Math.max(0, value)) * 100).toFixed(1);
  const line = points.map((value, i) => `${i ? "L" : "M"}${((i / Math.max(1, points.length - 1)) * 100).toFixed(2)} ${y(value)}`).join("");
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("w-full overflow-visible", className)} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.4" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {points.length > 1 ? <path d={`${line}L100 100L0 100Z`} fill={`url(#${id})`} /> : null}
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {limit === undefined ? null : <path d={`M0 ${y(limit)}H100`} stroke="var(--warn)" strokeWidth="1.5" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}
