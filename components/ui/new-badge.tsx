import { cn } from "@/lib/utils";

/** Recurso que chegou na versão mais recente. */
export function NewBadge({ className }: { className?: string }) {
  return <span className={cn("shrink-0 rounded-full bg-flame/15 px-2 py-0.5 text-xs font-semibold text-flame-core", className)}>Novo</span>;
}
