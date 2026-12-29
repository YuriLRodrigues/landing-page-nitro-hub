import { cn } from "@/lib/utils";
import { Cloud, MessageCircle, Music, RefreshCw, ShoppingBag } from "lucide-react";

const APPS = [
  { name: "Loja de jogos", Icon: ShoppingBag, keep: false },
  { name: "Bate-papo", Icon: MessageCircle, keep: false },
  { name: "Atualizador", Icon: RefreshCw, keep: false },
  { name: "Nuvem", Icon: Cloud, keep: true },
  { name: "Música", Icon: Music, keep: false },
];

/** Passos 2 e 3 do guia: a energia vai para desempenho e o que abre com o Windows vai desligando, um por um. */
export function StartupArt() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(90%_120%_at_85%_0%,#3d2fb8,#17133f_55%,#0c0b1e)]">
      <div className="absolute top-[11%] left-[5%] w-[52%] rounded-2xl bg-[#1b1a2b]/95 p-[3.4%] shadow-[0_30px_60px_-20px_#000] inset-ring inset-ring-white/10 transition-[translate] duration-700 ease-ui group-data-live/guide:-translate-y-2">
        <p className="text-[clamp(0.75rem,2.6cqw,1rem)] font-semibold">Abrem com o Windows</p>
        <ul className="mt-[4%] text-[clamp(0.7rem,2.3cqw,0.9rem)]">
          {APPS.map(({ name, Icon, keep }, index) => (
            <li key={name} className="flex items-center gap-2.5 border-t border-white/7 py-[2.6%] max-sm:py-[4.6%]">
              <Icon className="size-[1.15em] text-white/60" />
              <span className={cn("transition-opacity duration-500", !keep && "group-data-live/guide:opacity-60")} style={{ transitionDelay: `${index * 120}ms` }}>
                {name}
              </span>
              <span className="relative ml-auto h-[1.35em] w-[2.5em] overflow-clip rounded-full bg-white/14">
                <span
                  className={cn("absolute inset-0 rounded-full bg-primary transition-opacity duration-300", !keep && "group-data-live/guide:opacity-0")}
                  style={{ transitionDelay: `${index * 120}ms` }}
                />
                <span
                  className={cn(
                    "absolute top-[0.2em] left-[0.2em] size-[0.95em] translate-x-[1.15em] rounded-full bg-white transition-transform duration-300 ease-ui",
                    !keep && "group-data-live/guide:translate-x-0",
                  )}
                  style={{ transitionDelay: `${index * 120}ms` }}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute top-[13%] right-[5%] w-[34%]">
        <p className="grid text-[clamp(3rem,17cqw,7rem)] type-display leading-[0.85]">
          <span className="col-start-1 row-start-1 transition-[opacity,translate] duration-500 ease-ui group-data-live/guide:-translate-y-3 group-data-live/guide:opacity-0">
            {APPS.length}
          </span>
          <span className="col-start-1 row-start-1 translate-y-3 text-flame-core opacity-0 transition-[opacity,translate] delay-500 duration-500 ease-ui group-data-live/guide:translate-y-0 group-data-live/guide:opacity-100">
            {APPS.filter(({ keep }) => keep).length}
          </span>
        </p>
        <p className="mt-[6%] text-[clamp(0.7rem,2.3cqw,0.9rem)] leading-snug text-white/80">abrindo junto com o Windows</p>
      </div>
      <div className="absolute right-[5%] bottom-[11%] w-[34%] rounded-2xl bg-[#25233c]/95 p-[3.2%] shadow-[0_30px_60px_-16px_#000] inset-ring inset-ring-white/14 transition-[translate] delay-75 duration-700 ease-ui group-data-live/guide:translate-y-2">
        <p className="text-[clamp(0.75rem,2.6cqw,1rem)] font-semibold">Modo de energia</p>
        <div className="relative mt-[7%] mb-[4%] h-1.5 rounded-full bg-white/15">
          <span className="absolute inset-0 origin-left scale-x-50 rounded-full bg-flame transition-transform duration-700 ease-ui group-data-live/guide:scale-x-100" />
          <span className="absolute inset-0 translate-x-1/2 transition-transform duration-700 ease-ui group-data-live/guide:translate-x-full">
            <span className="absolute top-1/2 left-0 size-4.5 -translate-1/2 rounded-full border-4 border-[#25233c] bg-flame-core shadow-[0_0_14px_var(--flame)]" />
          </span>
        </div>
        <p className="relative grid text-[clamp(0.7rem,2.3cqw,0.9rem)] text-white/80">
          <span className="col-start-1 row-start-1 transition-opacity duration-300 group-data-live/guide:opacity-0">Equilibrado</span>
          <span className="col-start-1 row-start-1 text-right text-flame-core opacity-0 transition-opacity delay-300 duration-300 group-data-live/guide:opacity-100">
            Melhor desempenho
          </span>
        </p>
      </div>
    </div>
  );
}
