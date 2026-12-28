import { cn } from "@/lib/utils";
import { Play, RotateCcw } from "lucide-react";

/** O que o Modo jogo muda durante a partida. Antes e depois são iguais de propósito: é a promessa do recurso. */
const LANES = [
  { what: "Programas em segundo plano", normal: "Abertos", playing: "Fechados, menos os que você manter" },
  { what: "Plano de energia", normal: "Equilibrado", playing: "Alto desempenho" },
  { what: "Resolução da tela", normal: "1920 × 1080", playing: "1440 × 1080, esticada" },
  { what: "Memória RAM", normal: "Do jeito que estava", playing: "Limpa antes de abrir o jogo" },
];

/** A partida como uma linha do tempo: antes, jogando e depois, com o trecho "jogando" aceso. */
export function MatchTimeline({ className }: { className?: string }) {
  return (
    <figure className={cn("min-w-0", className)}>
      <div className="rounded-3xl glass sm:rounded-4xl">
        <table className="hidden w-full table-fixed border-collapse text-left md:table">
          <caption className="sr-only">O que o Modo jogo muda antes, durante e depois da partida</caption>
          <thead>
            <tr className="align-bottom">
              <th scope="col" className="w-[24%] px-7 pt-8 pb-5">
                <span className="sr-only">O que muda</span>
              </th>
              <th scope="col" className="px-6 pt-8 pb-5 text-lg font-bold text-muted-foreground">
                Antes
              </th>
              <th scope="col" className="w-[32%] rounded-t-3xl bg-flame/12 px-6 pt-8 pb-5">
                <span className="inline-flex items-center gap-2.5 text-2xl font-extrabold text-flame-core font-stretch-expanded">
                  <Play className="size-5 fill-current" aria-hidden />
                  Jogando
                </span>
              </th>
              <th scope="col" className="px-6 pt-8 pb-5">
                <span className="inline-flex items-center gap-2 text-lg font-bold text-muted-foreground">
                  <RotateCcw className="size-4" aria-hidden />
                  Fechou o jogo
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {LANES.map(({ what, normal, playing }) => (
              <tr key={what} className="border-t border-border">
                <th scope="row" className="px-7 py-5 font-semibold">
                  {what}
                </th>
                <td className="px-6 py-5 text-muted-foreground">{normal}</td>
                <td className="bg-flame/12 px-6 py-5 font-semibold text-flame-core">{playing}</td>
                <td className="px-6 py-5 text-muted-foreground">{normal}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="divide-y divide-border p-5 md:hidden">
          {LANES.map(({ what, normal, playing }) => (
            <div key={what} className="py-4 first:pt-1 last:pb-1">
              <dt className="font-semibold">{what}</dt>
              <dd className="mt-2 text-[0.9375rem] text-muted-foreground">Antes: {normal}</dd>
              <dd className="mt-1.5 rounded-xl bg-flame/12 px-3 py-2 text-[0.9375rem] font-semibold text-flame-core">Jogando: {playing}</dd>
              <dd className="mt-1.5 text-[0.9375rem] text-muted-foreground">Fechou o jogo: {normal}</dd>
            </div>
          ))}
        </dl>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Exemplo de perfil. Você escolhe o que muda em cada jogo, e VOLTAR AO NORMAL desfaz tudo mesmo se o app tiver fechado no meio.
      </figcaption>
    </figure>
  );
}
