"use client";

import { useEffect, useId, useState } from "react";

import { LINKS } from "@/lib/links";
import { getLatestReleaseFromApi, type LatestRelease } from "@/lib/release";
import { CircleCheck, CircleX } from "lucide-react";

type ReleaseHashProps = {
  /** Lido no build; pode estar atrasado se saiu uma versão depois. */
  initial: LatestRelease | null;
};

/** Acha o hash em qualquer texto colado: só o hash ou a tabela inteira que o PowerShell mostra. */
function findHash(text: string) {
  return text.match(/\b[0-9a-f]{64}\b/i)?.[0].toLowerCase();
}

/** SHA-256 que o PowerShell tem que mostrar. Começa com o valor do build e confere a release mais nova no navegador. */
export function ReleaseHash({ initial }: ReleaseHashProps) {
  const [release, setRelease] = useState(initial);
  const [pasted, setPasted] = useState("");
  const inputId = useId();

  useEffect(() => {
    let active = true;
    getLatestReleaseFromApi().then((latest) => {
      if (active && latest) {
        setRelease(latest);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (!release) {
    return (
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Compare com o SHA-256 publicado nas notas da{" "}
        <a href={LINKS.releases} target="_blank" rel="noopener noreferrer" className="rounded-sm font-medium text-primary-soft underline underline-offset-4 hover:text-foreground">
          versão mais recente
        </a>
        .
      </p>
    );
  }

  const hash = findHash(pasted);
  const matches = hash === release.setupSha256;

  return (
    <>
      <p className="mt-5 leading-relaxed text-muted-foreground">
        O resultado tem que ser igual a este (versão <strong className="font-semibold text-foreground">{release.version}</strong>
        {release.setupSize > 0 ? `, ${(release.setupSize / 1048576).toFixed(1).replace(".", ",")} MB` : ""}):
      </p>
      <p className="mt-3 rounded-2xl bg-background/80 px-4 py-3.5 font-mono text-[0.9375rem] leading-relaxed break-all text-ok">{release.setupSha256}</p>

      <label htmlFor={inputId} className="mt-5 block font-semibold text-foreground">
        Ou cole aqui o que o PowerShell mostrou
      </label>
      <input
        id={inputId}
        type="text"
        value={pasted}
        onChange={(e) => setPasted(e.target.value)}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={`${inputId}-resultado`}
        className="mt-2.5 h-12 w-full rounded-full border border-foreground/25 bg-background/80 px-5 font-mono text-[0.9375rem] text-foreground placeholder:text-muted-foreground focus-visible:border-flame"
        placeholder="Hash SHA-256"
      />
      <p id={`${inputId}-resultado`} className="mt-3 flex min-h-6 items-start gap-2 text-[0.9375rem] leading-normal" aria-live="polite">
        {!pasted.trim() ? (
          <span className="text-muted-foreground">A comparação é feita aqui no navegador. Nada é enviado.</span>
        ) : !hash ? (
          <span className="text-warn">Isso não parece um SHA-256: ele tem 64 letras e números.</span>
        ) : matches ? (
          <>
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
            <span className="font-semibold text-ok">É igual. Este é o instalador oficial da versão {release.version}.</span>
          </>
        ) : (
          <>
            <CircleX className="mt-0.5 size-5 shrink-0 text-bad" aria-hidden />
            <span className="font-semibold text-bad">É diferente. Não abra o arquivo: apague e baixe de novo por esta página.</span>
          </>
        )}
      </p>
    </>
  );
}
