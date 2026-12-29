import type { StaticImageData } from "next/image";

import { cn } from "@/lib/utils";

type PhotoProps = {
  src: StaticImageData;
  /** Versão menor, para celular. */
  small?: StaticImageData;
  sizes?: string;
  alt: string;
  className?: string;
};

/** Imagem de `assets/`. O site é estático e o `next/image` não gera tamanhos: a versão menor já vem pronta do render. */
export function Photo({ src, small, sizes = "100vw", alt, className }: PhotoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src.src}
      srcSet={small ? `${small.src} ${small.width}w, ${src.src} ${src.width}w` : undefined}
      sizes={small ? sizes : undefined}
      width={src.width}
      height={src.height}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn(className)}
    />
  );
}
