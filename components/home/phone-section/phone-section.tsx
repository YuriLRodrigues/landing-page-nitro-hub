import Link from "next/link";

import { Container } from "@/components/ui/container";
import { Photo } from "@/components/ui/photo";

import phoneSmall from "@/assets/celular-p.webp";
import phone from "@/assets/celular.webp";
import { ArrowRight } from "lucide-react";

import { PhoneScreen } from "./phone-screen";

/** O celular na mesa, ao lado do teclado, com o painel do PC aceso. A foto é um render próprio; a tela é desenhada por cima. */
export function PhoneSection() {
  return (
    <section id="celular" aria-labelledby="phone-title" className="relative overflow-clip">
      <div className="relative lg:h-[min(62rem,72vw)]">
        <div className="relative mx-auto aspect-[1500/1240] w-[165%] max-w-none -translate-x-[20.5%] [content-visibility:auto] sm:w-full sm:translate-x-0 lg:absolute lg:inset-y-0 lg:right-[-6%] lg:h-full lg:w-auto lg:[mask-image:linear-gradient(90deg,transparent,#000_38%,#000_88%,transparent)]">
          <Photo
            src={phone}
            small={phoneSmall}
            sizes="(max-width: 640px) 165vw, 75vw"
            alt="Celular num suporte, ao lado do teclado, com o painel do NITRO HUB na tela"
            className="absolute inset-0 size-full"
          />
          <PhoneScreen />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--background),transparent_16%,transparent_78%,var(--background))] lg:hidden" aria-hidden />
        </div>
        <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,var(--background),transparent_16%,transparent_80%,var(--background))] lg:block" aria-hidden />
        <Container className="relative pt-6 pb-16 lg:flex lg:h-full lg:items-center lg:py-0">
          <div className="max-w-[32rem]">
            <h2 id="phone-title" className="unveil text-[clamp(2.1rem,5.4vw,5rem)] type-display">
              O celular vira o painel do PC
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-pretty text-muted-foreground">
              Leia o QR code e pronto, sem instalar nada no telefone. FPS, temperaturas e alertas ficam na tela dele enquanto você joga. Controlar o PC é uma permissão à parte, que
              vem desligada.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-1">
              {[
                ["/recursos/painel-no-celular", "Painel no celular"],
                ["/recursos/espelhar-no-celular", "Espelhar a tela"],
              ].map(([href, label]) => (
                <Link key={href} href={href ?? ""} prefetch={false} className="group inline-flex min-h-11 items-center gap-2 font-semibold text-flame-core">
                  {label}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                </Link>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Imagem ilustrativa, com números de exemplo.</p>
          </div>
        </Container>
      </div>
    </section>
  );
}
