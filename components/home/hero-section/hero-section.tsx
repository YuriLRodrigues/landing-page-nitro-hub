import { Portal } from "@/components/burner/portal";
import { DownloadLink } from "@/components/home/download-link";
import { buttonVariants } from "@/components/ui/button";

import { getLatestRelease } from "@/lib/release";
import { cn } from "@/lib/utils";

/** Em celular baixo, some o que não faz falta para entender. */
const TALL = "max-lg:[@media(max-height:44rem)]:hidden";

/** No celular os dois botões dividem a linha: sobra altura para o anel. */
const ACTION = "max-sm:[@media(max-height:44rem)]:h-12 max-sm:flex-1 max-sm:gap-1.5 max-sm:px-2 max-sm:text-[0.9375rem]";

/** A abertura: o que é, para quem, de graça e o botão. Ao lado, o anel que mede esta página e leva para dentro do jogo. */
export async function HeroSection() {
  const release = await getLatestRelease();
  const size = release && release.setupSize > 0 ? `${Math.round(release.setupSize / 1048576)} MB` : null;

  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative -mt-19">
      <Portal
        ending={
          <>
            <h2 className="text-[1.375rem] type-title sm:text-2xl lg:text-[2rem]">É isto que aparece no seu jogo.</h2>
            <p className={cn("mt-1.5 text-base leading-snug text-white/85 lg:text-lg", TALL)}>Os números ficam por cima da imagem, enquanto você joga.</p>
            <DownloadLink label="Baixar grátis" className="mt-3 max-sm:h-12 max-sm:w-full sm:mt-4 lg:mt-5" />
          </>
        }
      >
        <p className="text-[min(1rem,4.15vw)] font-semibold whitespace-nowrap text-flame-core sm:text-lg">App grátis para quem joga no Windows 11 e 10</p>
        <h1
          id="hero-title"
          className="mt-2 text-[clamp(2.7rem,min(14.4vw,calc(var(--stage)*0.076)),7rem)] leading-[0.88] font-black tracking-[-0.04em] font-stretch-expanded lg:mt-5 lg:text-[clamp(4rem,min(8.4vw,14.5svh),8.6rem)] lg:[@media(max-height:40rem)]:text-[11.5svh]"
        >
          {["Cada", "frame", "conta."].map((word, index) => (
            <span key={word}>
              <span className="animate-pressurize block" style={{ animationDelay: `${index * 90}ms` }}>
                {word}
              </span>{" "}
            </span>
          ))}
        </h1>
        <p className="mt-3.5 max-w-[33rem] text-[min(1.0625rem,4.4vw)] leading-snug text-pretty text-[#c9cbdb] sm:text-xl sm:leading-relaxed lg:mt-6">
          O <strong className="font-semibold text-foreground">NITRO HUB</strong> mostra o FPS e as temperaturas por cima do jogo, acha o que está travando
          <span className={TALL}> e deixa o PC pronto para jogar com um clique</span>.
        </p>

        <div className="mt-4 flex gap-2 sm:gap-3 lg:mt-7">
          <DownloadLink label="Baixar grátis" className={ACTION} />
          <a href="#recursos" className={cn(buttonVariants({ variant: "outline", size: "lg" }), ACTION)}>
            Ver o que ele faz
          </a>
        </div>
        <p className="mt-3 text-[0.9375rem] leading-snug text-[#c9cbdb] lg:mt-5">
          {release ? `Versão ${release.version}${size ? `, ${size}` : ""}. ` : ""}Em português, sem anúncios e sem cadastro.
        </p>
      </Portal>
    </section>
  );
}
