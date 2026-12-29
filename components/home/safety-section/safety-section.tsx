import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Photo } from "@/components/ui/photo";

import game from "@/assets/pista.webp";
import { cn } from "@/lib/utils";
import { Check, Lock, X } from "lucide-react";

import { PairingCode } from "./pairing-code";
import { TweaksWindow } from "./tweaks-window";

type Rule = { title: string; text?: string };

/** O texto só entra onde nenhum bloco de cima já mostra a promessa. */
const NEVER: Rule[] = [
  { title: "Injeta algo no jogo" },
  { title: "Desliga a proteção do Windows" },
  { title: "Apaga arquivos ou atualiza programas sozinho", text: "Você revisa, escolhe e confirma antes." },
  { title: "Deixa o celular mandar no PC sem permissão" },
  { title: "Mostra anúncio ou pede cadastro", text: "Também não pede senha do Discord, da Steam nem do banco." },
];

const ALWAYS: Rule[] = [
  { title: "Pede administrador ao abrir", text: "O Windows só libera os sensores e os ajustes do sistema assim." },
  { title: "Mostra o que vai mudar", text: "E oferece criar um ponto de restauração antes." },
  { title: "Guarda o caminho de volta", text: "O Modo jogo desfaz tudo quando o jogo fecha." },
  { title: "Tranca o que é arriscado" },
  { title: "Procura versão nova dele mesmo", text: "Ao abrir e a cada 12 horas. Dá para desligar." },
];

function Tile({ title, text, className, children }: { title: string; text: string; className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "group/tile relative overflow-clip rounded-3xl bg-[linear-gradient(160deg,#191927,#101019_60%)] p-5 inset-ring inset-ring-white/7 transition-shadow duration-300 hover:inset-ring-white/18 sm:rounded-4xl sm:p-7",
        className,
      )}
    >
      <div>
        <h3 className="text-xl type-title">{title}</h3>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}

/** O jogo embaixo, o overlay em outra janela por cima. As duas se separam com a rolagem e com o ponteiro. */
function OverlayLayers() {
  return (
    <div className="relative mt-12 aspect-[16/9] [perspective:1100px] sm:mx-6 md:mt-0 md:aspect-[16/8.4]" aria-hidden>
      <div className="absolute inset-x-[11%] top-[8%] aspect-video [transform:rotateX(56deg)_rotateZ(-24deg)] [transform-style:preserve-3d]">
        <div className="absolute inset-0 overflow-clip rounded-xl shadow-[0_60px_80px_-20px_#000]">
          <Photo src={game} alt="" className="size-full object-cover" />
          <span className="absolute bottom-[7%] left-[4%] text-sm font-semibold text-white/90 sm:text-base">Jogo</span>
        </div>
        <div className="layer-lift absolute inset-0 rounded-xl border border-dashed border-flame/70 bg-flame/6">
          <div className="absolute top-[7%] left-[4%] rounded-lg bg-black/80 px-3 py-2 text-xs leading-snug font-bold sm:text-sm">
            <span className="block text-ok">144 FPS</span>
            <span className="block text-flame-core">GPU 64 °C</span>
          </div>
          <span className="absolute right-[4%] bottom-[7%] text-sm font-semibold text-flame-core sm:text-base">Janela do overlay</span>
        </div>
      </div>
    </div>
  );
}

function LockedRisk() {
  return (
    <div className="mt-5 rounded-2xl bg-black/25 p-4 inset-ring inset-ring-bad/45" aria-hidden>
      <p className="flex items-center justify-between text-sm font-semibold">
        Clock do núcleo
        <span className="rounded-md bg-bad/15 px-2 py-0.5 text-bad">Risco alto</span>
      </p>
      <div className="relative mt-5 mb-2 h-1.5 rounded-full bg-white/10">
        <span className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-white/20" />
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-[#2a2438] text-bad inset-ring inset-ring-bad/50 group-hover/tile:animate-[shake_0.45s_ease-in-out]">
          <Lock className="size-4" />
        </span>
      </div>
    </div>
  );
}

function Rules({ word, rules, never }: { word: string; rules: Rule[]; never?: boolean }) {
  return (
    <div>
      <h3 className="text-2xl type-title">{word}</h3>
      <ul className="mt-4">
        {rules.map(({ title, text }) => (
          <li key={title} className="flex gap-3 border-t border-border py-3.5">
            {never ? <X className="mt-0.5 size-5 shrink-0 text-bad" aria-hidden /> : <Check className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />}
            <p className="text-pretty">
              <span className="font-semibold">{title}</span>
              {text ? <span className="block text-[0.9375rem] text-muted-foreground">{text}</span> : null}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** As promessas de segurança, cada uma ao lado do pedaço do app que a cumpre. */
export function SafetySection() {
  return (
    <section id="seguranca" aria-labelledby="safety-title" className="relative py-24 sm:py-32">
      <Container>
        <h2 id="safety-title" className="unveil text-[clamp(2.1rem,5vw,4.6rem)] type-display">
          Nada escondido no seu PC
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
          Mexer no PC dá medo quando não dá para desfazer. Veja o que ele muda, e devolva com um clique.
        </p>

        <div className="mt-10 grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-12">
          <div className="min-w-0 md:col-span-2 lg:col-span-8 lg:row-span-2">
            <TweaksWindow />
          </div>
          <Tile title="Celular só com código" text="Cada conexão pede um código novo, que aparece só na tela do PC." className="lg:col-span-4">
            <PairingCode />
          </Tile>
          <Tile title="Risco alto vem trancado" text="O overclock só abre depois da sua confirmação." className="lg:col-span-4">
            <LockedRisk />
          </Tile>
          <Tile
            title="O overlay não entra no jogo"
            text="É uma janela transparente por cima, que ignora cliques. Mesmo assim, cada jogo tem as próprias regras."
            className="md:col-span-2 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-center md:gap-6 lg:col-span-12"
          >
            <OverlayLayers />
          </Tile>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Ilustrações do app, com códigos e números de exemplo.</p>

        <div className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
          <Rules word="Nunca" rules={NEVER} never />
          <Rules word="Sempre" rules={ALWAYS} />
        </div>
      </Container>
    </section>
  );
}
