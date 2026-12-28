function Marker({ n }: { n: number }) {
  return <span className="grid size-6 shrink-0 place-items-center rounded-full bg-flame text-sm font-bold text-background">{n}</span>;
}

/**
 * Esquema do aviso do SmartScreen (não é a tela real): mostra onde clicar, na ordem.
 * O desenho fica escondido dos leitores de tela; o texto do passo já explica os cliques.
 */
export function SmartScreenMockup() {
  return (
    <div className="mt-6 max-w-md rounded-2xl bg-[#103a66] p-5" aria-hidden>
      <p className="font-semibold">O Windows protegeu o computador</p>
      <p className="mt-3 flex items-center gap-2.5 text-[0.9375rem]">
        <Marker n={1} />
        <span className="underline underline-offset-4">Mais informações</span>
      </p>
      <p className="mt-5 flex flex-wrap items-center justify-end gap-2.5 text-sm font-semibold">
        <Marker n={2} />
        <span className="border-2 border-white px-3 py-1.5">Executar assim mesmo</span>
        <span className="bg-white/15 px-3 py-2 text-white/80">Não executar</span>
      </p>
    </div>
  );
}
