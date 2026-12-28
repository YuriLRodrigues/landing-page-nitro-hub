import type { ReactNode } from "react";

import { DownloadLink } from "@/components/home/download-link";
import { Container } from "@/components/ui/container";
import { RichText } from "@/components/ui/rich-text";
import { SectionTitle } from "@/components/ui/section-title";

import { LINKS } from "@/lib/links";

import { OfficialDownload } from "./official-download";
import { SmartScreenMockup } from "./smartscreen-mockup";

type Step = { title: string; body: string; extra?: ReactNode };

const STEPS: Step[] = [
  {
    title: "Baixe o instalador",
    body: "O botão baixa o `NitroHub-Setup.exe` mais recente, direto do GitHub oficial. Não use links que mandarem no Discord ou em outros sites.",
    extra: <DownloadLink size="md" className="mt-6" label="Baixar grátis" />,
  },
  {
    title: "Libere no aviso do Windows",
    body: "O instalador ainda não tem assinatura digital paga, então o SmartScreen pode avisar. Clique em **Mais informações** e em **Executar assim mesmo**.",
    extra: <SmartScreenMockup />,
  },
  {
    title: "Instale e jogue",
    body: "Ele ganha atalho no menu Iniciar e pode abrir junto com o Windows. Quando sai uma versão nova, avisa e se atualiza com um clique, sem esse aviso de novo.",
  },
];

export function InstallSection() {
  return (
    <section id="instalar" aria-labelledby="install-title" className="border-t border-border py-20 sm:py-28">
      <Container>
        <SectionTitle id="install-title" title="Instale em três passos" />

        <ol className="mt-14 grid gap-x-10 gap-y-12 lg:grid-cols-3">
          {STEPS.map(({ title, body, extra }, index) => (
            <li key={title} className="min-w-0">
              <p
                className="bg-[linear-gradient(180deg,var(--flame-core),var(--flame)_45%,var(--primary))] bg-clip-text text-8xl leading-[0.85] font-black text-transparent font-stretch-expanded"
                aria-hidden
              >
                {index + 1}
              </p>
              <h3 className="mt-5 text-2xl type-title">
                <span className="sr-only">Passo {index + 1}: </span>
                {title}
              </h3>
              <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">
                <RichText text={body} />
              </p>
              {extra}
            </li>
          ))}
        </ol>

        <OfficialDownload />

        <div className="mt-12 grid gap-x-16 gap-y-6 leading-relaxed text-muted-foreground md:grid-cols-2">
          <p>
            <RichText text="**Temperatura da CPU:** o app usa o driver gratuito PawnIO para ler a CPU. Se ele não estiver instalado, o NITRO HUB avisa e oferece instalar pelo winget." />
          </p>
          <p>
            <RichText text={`**Prefere sem instalar?** Em [todas as versões](${LINKS.releases}) há o \`NitroHub.exe\` e o \`.zip\`, que rodam de qualquer pasta.`} />
          </p>
        </div>
      </Container>
    </section>
  );
}
