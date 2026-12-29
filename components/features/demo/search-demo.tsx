"use client";

import { Fragment, useEffect, useId, useState } from "react";

import { cn } from "@/lib/utils";
import { File, Folder, Search } from "lucide-react";

import { DemoWindow, Readout } from "./kit";
import { useCalm, useOnScreen } from "./use-demo";

const HOME = "C:\\Users\\Ana";
/** [nome, pasta, marca]. Arquivos inventados; nome sem ponto no meio é pasta. */
const FILES: [string, string, ("oculto" | "sistema" | "temporário")?][] = [
  [".minecraft", `${HOME}\\AppData\\Roaming`, "oculto"],
  ["AppData", HOME, "oculto"],
  ["saves", `${HOME}\\AppData\\Roaming\\.minecraft`, "oculto"],
  ["options.txt", `${HOME}\\AppData\\Roaming\\.minecraft`, "oculto"],
  ["Meu Mundo.zip", `${HOME}\\Downloads`],
  ["Temp", `${HOME}\\AppData\\Local`, "temporário"],
  ["Temp", "C:\\Windows", "temporário"],
  ["instalacao-3f2a.tmp", `${HOME}\\AppData\\Local\\Temp`, "temporário"],
  ["pagefile.sys", "C:\\", "sistema"],
  ["hosts", "C:\\Windows\\System32\\drivers\\etc", "sistema"],
  ["campanha-01.sav", "D:\\Jogos\\Aventura\\Saves"],
  ["campanha-02.sav", "D:\\Jogos\\Aventura\\Saves"],
  ["corrida.sav", `${HOME}\\Documents\\My Games\\Corrida`],
  ["config.ini", `${HOME}\\Documents\\My Games\\Corrida`],
  ["boleto-novembro.pdf", `${HOME}\\Downloads`],
  ["manual-placa-mae.pdf", `${HOME}\\Downloads`],
  ["curriculo.pdf", `${HOME}\\Documents`],
  ["curriculo.docx", `${HOME}\\Documents`],
  ["trabalho-final.docx", `${HOME}\\Documents\\Faculdade`],
  ["orcamento.xlsx", `${HOME}\\Documents`],
  ["ferias-praia.jpg", `${HOME}\\Pictures\\2026`],
  ["print-recorde.png", `${HOME}\\Pictures\\Screenshots`],
  ["clipe-ace.mp4", `${HOME}\\Videos\\Capturas`],
  ["steamapps", "D:\\SteamLibrary"],
  ["Jogos", "D:\\"],
];
/** O que ela digita sozinha: poucas letras, e a lista vai afunilando. */
const TYPED = "sav";
const SAMPLES = [".minecraft", "ext:pdf", "*.sav", "temp", "documents\\curr"];
const SHOWN = 6;

/** Os mesmos filtros do app: parte do nome, `ext:`, `*` e `pasta\arquivo`. */
function find(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [];
  }
  const slash = q.lastIndexOf("\\");
  return FILES.filter(([rawName, rawFolder]) => {
    const name = rawName.toLowerCase();
    const folder = rawFolder.toLowerCase();
    if (q.startsWith("ext:")) {
      return q.length > 4 && name.endsWith(`.${q.slice(4)}`);
    }
    if (q.startsWith("*")) {
      return name.endsWith(q.slice(1));
    }
    return slash > 0 ? folder.includes(q.slice(0, slash)) && name.includes(q.slice(slash + 1)) : name.includes(q);
  });
}

/** Pesquisar tudo: o resultado muda a cada letra. Digita sozinha uma vez, até a pessoa mexer. */
export function SearchDemo() {
  const id = useId();
  const calm = useCalm();
  const [ref, visible] = useOnScreen<HTMLElement>();
  const [query, setQuery] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!visible || touched || query === TYPED) {
      return;
    }
    const timer = setTimeout(() => setQuery(calm ? TYPED : TYPED.slice(0, query.length + 1)), calm ? 0 : 420);
    return () => clearTimeout(timer);
  }, [visible, touched, query, calm]);

  const results = find(query);
  const type = (value: string) => {
    setTouched(true);
    setQuery(value);
  };

  return (
    <DemoWindow
      ref={ref}
      path="Pesquisar"
      caption={`Demonstração com ${FILES.length} arquivos inventados. No app, a busca é nos seus discos.`}
      aside={
        <>
          <Readout value={String(results.length)} text={results.length === 1 ? "resultado" : "resultados"} />
          <div>
            <p className="text-sm font-semibold text-muted-foreground">Experimente</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SAMPLES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => type(sample)}
                  className="min-h-11 cursor-pointer rounded-full bg-foreground/8 px-4 font-mono text-[0.9375rem] transition-colors hover:bg-foreground/15"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <label htmlFor={id} className="sr-only">
        Pesquisar nos arquivos de exemplo
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-flame" aria-hidden />
        <input
          id={id}
          type="search"
          value={query}
          onChange={(event) => type(event.target.value)}
          onFocus={() => setTouched(true)}
          placeholder="Nome do arquivo ou da pasta"
          autoComplete="off"
          spellCheck={false}
          className="h-16 w-full rounded-full border border-foreground/20 bg-background/70 pr-5 pl-13 text-xl font-semibold placeholder:font-normal placeholder:text-muted-foreground"
        />
      </div>
      <ul className="mt-5 min-h-[23rem]">
        {results.slice(0, SHOWN).map(([name, folder, mark]) => {
          const Icon = /.\.\w+$/.test(name) ? File : Folder;
          return (
            <li key={folder + name} className="flex min-h-15 items-center gap-4 border-b border-border py-2.5">
              <Icon className="size-5 shrink-0 text-flame" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold break-words">{name}</span>
                <span className="block text-sm break-words text-muted-foreground">
                  {folder.split("\\").map((part, index) => (
                    <Fragment key={index}>
                      {index > 0 ? (
                        <>
                          {"\\"}
                          <wbr />
                        </>
                      ) : null}
                      {part}
                    </Fragment>
                  ))}
                </span>
              </span>
              {mark ? (
                <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-sm", mark === "sistema" ? "bg-warn/15 text-warn" : "bg-flame/12 text-flame-core")}>{mark}</span>
              ) : null}
            </li>
          );
        })}
        {results.length > SHOWN ? <li className="pt-3 text-[0.9375rem] text-muted-foreground">E mais {results.length - SHOWN}</li> : null}
        {touched && query.trim() && results.length === 0 ? <li className="pt-3 leading-relaxed text-muted-foreground">Nada com esse nome aqui. Tente um dos exemplos.</li> : null}
      </ul>
    </DemoWindow>
  );
}
