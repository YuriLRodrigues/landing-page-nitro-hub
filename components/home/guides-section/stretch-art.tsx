import { Photo } from "@/components/ui/photo";

import ship from "@/assets/nave.webp";
import scene from "@/assets/pista.webp";

/** A tela esticada, com a conta certa: 4:3 ocupando 16:9 é a mesma imagem 1,333 vez mais larga, com as laterais de fora. */
export function StretchArt() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(100%_130%_at_50%_0%,#33304e,#15141f_60%,#0d0d14)]">
      <div className="absolute inset-x-[13%] top-[9%] aspect-video rounded-xl bg-black p-[1.1%] shadow-[0_40px_70px_-20px_#000] inset-ring inset-ring-white/15">
        <div className="relative size-full overflow-clip rounded-md">
          <div className="absolute inset-0 transition-transform duration-900 ease-ui group-data-live/guide:scale-x-[1.3333]">
            <Photo src={scene} alt="" className="absolute inset-0 size-full object-cover" />
            <Photo src={ship} alt="" className="absolute bottom-[7%] left-[34%] w-[32%]" />
            <span className="absolute top-[25%] left-[43.5%] aspect-square w-[13%] rounded-full border-2 border-bad/90">
              <span className="absolute inset-[36%] rounded-full bg-bad" />
            </span>
          </div>
          <p className="absolute top-[5%] left-[3%] grid rounded-md bg-black/75 px-[0.7em] py-[0.35em] text-[clamp(0.7rem,2.3cqw,0.9rem)] font-bold">
            <span className="col-start-1 row-start-1 transition-opacity duration-300 group-data-live/guide:opacity-0">16:9 · 1920 × 1080</span>
            <span className="col-start-1 row-start-1 text-flame-core opacity-0 transition-opacity delay-200 duration-300 group-data-live/guide:opacity-100">
              4:3 esticada · 1440 × 1080
            </span>
          </p>
        </div>
      </div>
      <span className="absolute bottom-[7.5%] left-1/2 h-[10%] w-[9%] -translate-x-1/2 bg-[linear-gradient(#0c0c14,#2b2a3c)] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
      <span className="absolute bottom-[5.5%] left-1/2 h-[2.4%] w-[30%] -translate-x-1/2 rounded-full bg-[linear-gradient(#45435c,#1d1c29)]" />
    </div>
  );
}
