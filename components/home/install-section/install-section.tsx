import { DownloadLink } from "@/components/home/download-link";
import { Container } from "@/components/ui/container";
import { RichText } from "@/components/ui/rich-text";

import { LINKS } from "@/lib/links";

import { InstallStage } from "./install-stage";
import { Requirements } from "./requirements";

const STEPS = [
  {
    title: "Baixe o instalador",
    body: "O botão baixa o `NitroHub-Setup.exe` mais recente, direto do GitHub oficial. Não use links que mandarem no Discord ou em outros sites.",
    extra: <DownloadLink size="md" className="mt-6 self-start" label="Baixar grátis" />,
  },
  {
    title: "Libere no aviso do Windows",
    body: "O instalador ainda não tem assinatura digital paga, então o SmartScreen pode avisar. Clique em **Mais informações** e em **Executar assim mesmo**.",
  },
  {
    title: "Instale e jogue",
    body: "Ele ganha atalho no menu Iniciar e pode abrir junto com o Windows. Quando sai uma versão nova, avisa e se atualiza com um clique, sem esse aviso de novo.",
  },
];

export function InstallSection() {
  return (
    <section id="instalar" aria-labelledby="install-title" className="relative py-24 sm:py-32">
      <Container>
        <h2 id="install-title" className="unveil text-[clamp(2.1rem,6.2vw,5.6rem)] type-display">
          Do clique ao jogo
        </h2>
        <InstallStage steps={STEPS.map(({ body, ...step }) => ({ ...step, body: <RichText text={body} /> }))} />
        <Requirements />
        <p className="mt-6 max-w-3xl leading-relaxed text-pretty text-muted-foreground">
          <RichText text={`**Prefere sem instalar?** Em [todas as versões](${LINKS.releases}) há o \`NitroHub.exe\` e o \`.zip\`, que rodam de qualquer pasta.`} />
        </p>
      </Container>
    </section>
  );
}
