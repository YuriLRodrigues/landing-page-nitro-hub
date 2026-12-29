/** Condições do `gsap.matchMedia`: sem `moving`, nada prende, nada desliza e tudo já nasce no estado final. */
export const MEDIA = {
  moving: "(prefers-reduced-motion: no-preference)",
  still: "(prefers-reduced-motion: reduce)",
  mouse: "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
};

async function load() {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
  gsap.registerPlugin(ScrollTrigger);
  // No celular, a barra do Safari some e volta ao rolar: isso não é mudança de tamanho.
  ScrollTrigger.config({ ignoreMobileResize: true });
  return { gsap, ScrollTrigger };
}

type Gsap = Awaited<ReturnType<typeof load>>;
let loading: Promise<Gsap> | undefined;

/**
 * Usa o GSAP e devolve a limpeza, para chamar num `useEffect`. Ele fica fora do carregamento inicial (são uns 50 KB que
 * disputariam a rede com o texto) e chega logo depois de a página ficar pronta. Sem rede, a página segue sem as cenas.
 */
export function withGsap(setup: (tools: Gsap) => () => void) {
  let clean: (() => void) | undefined;
  let gone = false;
  (loading ??= load())
    .then((tools) => {
      if (!gone) {
        clean = setup(tools);
      }
    })
    .catch(() => (loading = undefined));
  return () => {
    gone = true;
    clean?.();
  };
}
