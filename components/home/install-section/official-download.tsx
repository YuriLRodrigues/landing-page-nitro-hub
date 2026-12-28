import { RichText } from "@/components/ui/rich-text";

import { LINKS } from "@/lib/links";
import { getLatestRelease } from "@/lib/release";
import { ShieldAlert, ShieldCheck } from "lucide-react";

import { ReleaseHash } from "./release-hash";

const NEVER = [
  "nunca é enviado em .zip ou .rar com senha, nem por link no Discord;",
  "nunca pede login do Discord, da Steam, do e-mail ou do banco;",
  "nunca pede para desativar o antivírus;",
  'não vem junto de "jogos" ou programas para testar.',
];

/** Onde baixar com segurança, como conferir o arquivo (SHA-256) e o que o NITRO HUB nunca faz: contra instaladores falsos. */
export async function OfficialDownload() {
  const release = await getLatestRelease();

  return (
    <div id="download-oficial" className="mt-16 grid rounded-3xl glass sm:rounded-4xl lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="min-w-0 p-5 sm:p-8">
        <h3 className="flex items-center gap-3 text-xl type-title sm:text-2xl">
          <ShieldCheck className="size-6 shrink-0 text-ok" aria-hidden />
          Confira se o arquivo é o oficial
        </h3>
        <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">
          <RichText text={`Baixe só por esta página ou pela [página oficial no GitHub](${LINKS.releases}). Para ter certeza, abra o PowerShell na pasta do arquivo e rode:`} />
        </p>
        <pre
          className="mt-4 overflow-x-auto rounded-2xl bg-background/80 px-4 py-3.5 font-mono text-[0.8125rem] sm:text-[0.9375rem]"
          tabIndex={0}
          aria-label="Comando do PowerShell"
        >
          Get-FileHash .\NitroHub-Setup.exe
        </pre>
        <ReleaseHash initial={release} />
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          <RichText text="Cada versão no GitHub também traz o arquivo `SHA256SUMS.txt`, com o hash de todos os arquivos dela." />
        </p>
      </div>

      <div className="border-t border-border p-5 sm:p-8 lg:border-t-0 lg:border-l">
        <h3 className="flex items-center gap-3 text-xl type-title sm:text-2xl">
          <ShieldAlert className="size-6 shrink-0 text-warn" aria-hidden />
          Cuidado com cópias falsas
        </h3>
        <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">Golpistas usam nomes de apps conhecidos para espalhar vírus. O NITRO HUB:</p>
        <ul className="mt-4 space-y-2.5 leading-relaxed text-muted-foreground">
          {NEVER.map((text) => (
            <li key={text} className="relative pl-5">
              <span className="absolute top-[0.62em] left-0 size-1.5 rounded-full bg-warn" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">
          Recebeu um arquivo assim? Não abra. Se já abriu, troque as senhas por outro aparelho, a começar pelo Discord.
        </p>
      </div>
    </div>
  );
}
