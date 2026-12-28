import Image from "next/image";

import { cn } from "@/lib/utils";
import logo from "@/public/logo.png";

type NitroLogoProps = {
  className?: string;
  /** Tamanho do quadro do logo, em px. */
  size?: number;
};

/** Logo do app (o "N" com a seta) num quadro escuro com o violeta do Nitro. Decorativo: o nome vem ao lado. */
export function NitroLogo({ className, size = 36 }: NitroLogoProps) {
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-[32%] border border-white/15 bg-[radial-gradient(120%_90%_at_25%_0%,#3a3278,#12121d_70%)]", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Image src={logo} alt="" width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} priority />
    </span>
  );
}

export function NitroWordmark({ className }: { className?: string }) {
  return <span className={cn("font-wordmark leading-none font-semibold tracking-[0.06em] text-foreground uppercase", className)}>NITRO HUB</span>;
}
