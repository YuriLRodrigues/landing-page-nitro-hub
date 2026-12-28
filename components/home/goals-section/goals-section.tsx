import Link from "next/link";
import type { ReactNode } from "react";

import { FeatureLinks } from "@/components/features/feature-links";
import { CheckUpMockup } from "@/components/mockups/check-up-mockup";
import { PhonePanelMockup } from "@/components/mockups/phone-panel-mockup";
import { Container } from "@/components/ui/container";
import { SectionTitle } from "@/components/ui/section-title";

import { FEATURES } from "@/lib/features";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowRight } from "lucide-react";

import { BottleneckDemo } from "./bottleneck-demo";
import { MatchTimeline } from "./match-timeline";
import { OverlayStudio } from "./overlay-studio";
import { RiskScale } from "./risk-scale";

/** O que o jogador quer fazer, na ordem em que costuma aparecer. Cada item é um capítulo logo abaixo. */
const GOALS = [
  { id: "ver-o-fps", name: "Ver o FPS", what: "FPS, 1% low e temperaturas por cima do jogo" },
  { id: "gargalo", name: "Achar o gargalo", what: "O que está segurando o seu FPS e o que fazer" },
  { id: "desempenho", name: "Ganhar desempenho", what: "Um clique antes de jogar, e tudo volta depois" },
  { id: "cuidar-do-pc", name: "Cuidar do PC", what: "Check-up com nota, limpeza e atualizações" },
  { id: "celular", name: "Usar pelo celular", what: "Os números e a tela do PC no navegador do celular" },
] as const;

/** Recursos que não entram em nenhum capítulo, mas também vêm no app. */
const EXTRAS = ["busca-rapida", "favoritos-e-atalhos", "aparencia", "nitro-maker"];

type ChapterProps = { id: string; title: string; text: ReactNode; children?: ReactNode; className?: string };

function ChapterText({ id, title, text, children, className }: ChapterProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <h3 id={`${id}-titulo`} className="text-[clamp(1.75rem,3.9vw,2.9rem)] type-display">
        {title}
      </h3>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg sm:leading-relaxed">{text}</p>
      {children}
    </div>
  );
}

export function GoalsSection() {
  const extras = FEATURES.filter((f) => EXTRAS.includes(f.slug));

  return (
    <section id="recursos" aria-labelledby="goals-title" className="border-t border-border pt-20 sm:pt-28">
      <Container>
        <div id="para-que-serve" className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
          <SectionTitle
            id="goals-title"
            title="Comece pelo que você precisa"
            description="O NITRO HUB junta num app, em português, o que normalmente pede vários, como Afterburner, CPU-Z, GPU-Z e LatencyMon."
          />
          <ul className="border-t border-border">
            {GOALS.map(({ id, name, what }) => (
              <li key={id} className="border-b border-border">
                <a href={`#${id}`} className="group flex items-center gap-4 rounded-lg py-4 sm:py-5">
                  <span className="min-w-0 flex-1">
                    <span className="widen block text-2xl leading-tight font-bold tracking-[-0.02em] group-hover:text-flame-core sm:text-[2rem]">{name}</span>
                    <span className="mt-1 block text-[0.9375rem] text-muted-foreground sm:text-base">{what}</span>
                  </span>
                  <ArrowDown className="size-5 shrink-0 text-flame transition-transform duration-200 group-hover:translate-y-1" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Container className="space-y-28 py-24 sm:space-y-40 sm:py-36">
        <article id="ver-o-fps" aria-labelledby="ver-o-fps-titulo">
          <ChapterText
            id="ver-o-fps"
            title="O FPS por cima do jogo, do seu jeito"
            text="Escolha o que aparece, o layout e a cor. O overlay mede o FPS pelos eventos do próprio Windows, sem injetar nada no jogo. Monte o seu:"
          />
          <OverlayStudio className="mt-10" />
          <FeatureLinks slugs={["overlay-de-fps", "biblioteca-e-sessoes", "perfis-compartilhaveis"]} className="mt-10 lg:grid-cols-3" />
        </article>

        <article id="gargalo" aria-labelledby="gargalo-titulo" className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
          <ChapterText
            id="gargalo"
            title="Descubra o que está segurando o seu FPS"
            text="Jogue uma partida com o detector ligado. Ele mostra quanto tempo cada peça limitou o jogo, em palavras simples, e o que fazer com isso."
          >
            <FeatureLinks slugs={["engasgos-e-gargalo", "fichas-do-hardware", "sensores-e-alertas"]} className="mt-10" />
          </ChapterText>
          <BottleneckDemo />
        </article>

        <article id="desempenho" aria-labelledby="desempenho-titulo">
          <ChapterText
            id="desempenho"
            title="Prepara o PC para jogar. Depois devolve como estava"
            text="Clique em JOGAR e o Modo jogo cuida do resto. Ele não promete FPS milagroso: tira da frente o que atrapalha, e o ganho depende do seu PC."
          />
          <MatchTimeline className="mt-10" />
          <div className="mt-16 grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
            <RiskScale />
            <FeatureLinks slugs={["modo-jogo", "otimizacao-do-windows", "ajustes-da-placa", "overclock", "benchmark-e-stress"]} />
          </div>
        </article>

        <article id="cuidar-do-pc" aria-labelledby="cuidar-do-pc-titulo" className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <ChapterText
            id="cuidar-do-pc"
            title="Saiba se o PC está bem em segundos"
            text="O check-up só lê: dá uma nota, diz o motivo de cada aviso em uma frase e leva direto à correção. Nada muda sem você pedir."
            className="lg:order-2"
          >
            <FeatureLinks slugs={["check-up", "limpeza", "atualizacoes", "inicializacao-e-apps"]} className="mt-10" />
          </ChapterText>
          <CheckUpMockup />
        </article>

        <article id="celular" aria-labelledby="celular-titulo" className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <ChapterText
            id="celular"
            title="Deixe o celular de lado, com os números do PC"
            text="Leia o QR code e pronto: nada para instalar no telefone. FPS, temperaturas e alertas ficam na tela dele enquanto você joga. Controlar o PC é uma permissão à parte, que vem desligada."
          >
            <FeatureLinks slugs={["painel-no-celular", "espelhar-no-celular"]} className="mt-10" />
          </ChapterText>
          <PhonePanelMockup />
        </article>

        <div className="border-t border-border pt-10">
          <h3 className="text-xl type-title sm:text-2xl">Também vem no app</h3>
          <FeatureLinks slugs={extras.map((f) => f.slug)} className="mt-6 sm:grid-cols-2 lg:grid-cols-4" />
          <Link
            href="/recursos"
            className="group mt-10 inline-flex items-center gap-2 rounded-full text-lg font-bold text-foreground font-stretch-semi-expanded hover:text-flame-core"
          >
            Ver os {FEATURES.length} recursos
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Container>
    </section>
  );
}
