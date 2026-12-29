import { cn } from "@/lib/utils";

import { SLOTS } from "./frame-meter";

/** Anel parado: aparece antes do JavaScript (e no lugar dele) e some quando as chamas acendem. O raio é metade da caixa. */
export function StillRing({ hidden, className }: { hidden: boolean; className?: string }) {
  return (
    <svg
      viewBox="-50 -50 100 100"
      className={cn("absolute inset-0 size-full -rotate-90 overflow-visible transition-opacity duration-700", hidden && "opacity-0", className)}
      aria-hidden
    >
      <circle r="50" fill="none" stroke="var(--flame-core)" strokeOpacity="0.6" strokeWidth="0.4" />
      <circle r="55" fill="none" stroke="var(--primary)" strokeOpacity="0.55" strokeWidth="10" pathLength={SLOTS} strokeDasharray="0.35 0.65" />
      <circle r="52.4" fill="none" stroke="var(--flame)" strokeOpacity="0.9" strokeWidth="4.8" pathLength={SLOTS} strokeDasharray="0.45 0.55" />
    </svg>
  );
}
