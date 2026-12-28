import { Container } from "@/components/ui/container";
import { RichText } from "@/components/ui/rich-text";
import { SectionTitle } from "@/components/ui/section-title";

import { Check, type LucideIcon, X } from "lucide-react";

const NEVER = [
  "**Não injeta nada no jogo.** O overlay é uma janela transparente por cima, que ignora cliques. Mesmo assim, cada jogo tem as próprias regras.",
  "**Não desliga a proteção do Windows.** Defender, VBS, UAC e Windows Update ficam como estão.",
  "**Não apaga seus arquivos nem atualiza seus programas por conta própria.** Você revisa, escolhe e confirma antes.",
  "**Não deixa o celular mandar no PC sem você permitir.** O controle vem desligado, e cada conexão pede um código novo.",
  "**Não tem anúncio nem cadastro.** E nunca pede senha do Discord, da Steam nem do banco.",
];

const DOES = [
  "**Pede administrador ao abrir.** O Windows só libera os sensores e os ajustes do sistema assim.",
  "**Mostra o que vai mudar** e oferece criar um ponto de restauração antes.",
  "**Guarda o caminho de volta.** Os ajustes têm Restaurar originais, e o Modo jogo desfaz tudo quando o jogo fecha.",
  "**Tranca o que é arriscado.** O overclock de risco alto só abre depois da sua confirmação.",
  "**Procura versão nova dele mesmo** ao abrir e a cada 12 horas, e confere o SHA-256 antes de instalar. Dá para desligar.",
];

function Ledger({ title, items, Icon, iconClassName }: { title: string; items: string[]; Icon: LucideIcon; iconClassName: string }) {
  return (
    <div>
      <h3 className="text-2xl type-title sm:text-3xl">{title}</h3>
      <ul className="mt-6">
        {items.map((item) => (
          <li key={item} className="flex gap-4 border-t border-border py-5 leading-relaxed text-pretty text-muted-foreground">
            <Icon className={`mt-0.5 size-5 shrink-0 ${iconClassName}`} strokeWidth={2.5} aria-hidden />
            <span>
              <RichText text={item} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SafetySection() {
  return (
    <section id="seguranca" aria-labelledby="safety-title" className="border-t border-border bg-card/60 py-20 sm:py-28">
      <Container>
        <SectionTitle
          id="safety-title"
          title="Nada escondido no seu PC"
          description="Mexer no PC dá medo quando não dá para desfazer. Por isso as regras do NITRO HUB são claras."
        />
        <div className="mt-14 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <Ledger title="O que ele não faz" items={NEVER} Icon={X} iconClassName="text-bad" />
          <Ledger title="O que ele faz" items={DOES} Icon={Check} iconClassName="text-ok" />
        </div>
      </Container>
    </section>
  );
}
