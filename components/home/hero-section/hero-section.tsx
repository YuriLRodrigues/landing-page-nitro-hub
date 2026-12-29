import { LiveBurner } from "@/components/burner/live-burner";
import { DownloadLink } from "@/components/home/download-link";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

import { getLatestRelease } from "@/lib/release";
import { cn } from "@/lib/utils";

/** A abertura: o que é, para quem, de graça e o botão. Atrás, o medidor que mostra na prática o que o app faz. */
export async function HeroSection() {
  const release = await getLatestRelease();
  const size = release && release.setupSize > 0 ? `${Math.round(release.setupSize / 1048576)} MB` : null;

  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative -mt-19">
      <div className="z-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:flex lg:h-svh lg:min-h-[38rem] lg:items-center">
        <Container className="pt-32 lg:pt-19">
          <div className="lg:pointer-events-auto lg:w-[min(43rem,53%)]">
            <p className="text-base font-semibold text-balance text-flame-core sm:text-lg">App grátis para quem joga no Windows 11 e 10</p>
            <h1
              id="hero-title"
              className="mt-5 text-[clamp(3.4rem,15.5vw,7rem)] leading-[0.88] font-black tracking-[-0.04em] font-stretch-expanded lg:text-[clamp(4.5rem,min(8.6vw,15svh),8.6rem)]"
            >
              {["Cada", "frame", "conta."].map((word, index) => (
                <span key={word}>
                  <span className="animate-pressurize block" style={{ animationDelay: `${index * 90}ms` }}>
                    {word}
                  </span>{" "}
                </span>
              ))}
            </h1>
            <p className="mt-7 max-w-[33rem] text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl sm:leading-relaxed">
              O <strong className="font-semibold text-foreground">NITRO HUB</strong> mostra o FPS e as temperaturas por cima do jogo, acha o que está travando e deixa o PC pronto
              para jogar com um clique.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <DownloadLink label="Baixar grátis" className="w-full sm:w-auto" />
              <a href="#recursos" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full sm:w-auto")}>
                Ver o que ele faz
              </a>
            </div>
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-muted-foreground">
              {release ? `Versão ${release.version}${size ? `, ${size}` : ""}. ` : ""}Em português, sem anúncios e sem cadastro.
            </p>
          </div>
        </Container>
      </div>
      <LiveBurner />
    </section>
  );
}
