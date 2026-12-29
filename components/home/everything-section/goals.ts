import type { GroupId } from "@/lib/features";

/** Os grupos de `lib/features`, ditos como o que a pessoa quer fazer. `inside` conta o que há em cada um antes do clique. */
export const GOALS: Record<GroupId, { label: string; inside: string; caption: string }> = {
  jogo: {
    label: "Jogar",
    inside: "Modo jogo, overlay de FPS, biblioteca e perfis",
    caption: "A página Overlay, como está ficando na próxima versão.",
  },
  desempenho: {
    label: "Ajustar o desempenho",
    inside: "Overclock, Windows, placa de vídeo e benchmarks",
    caption: "Ilustração do stress test, com valores de exemplo.",
  },
  sensores: {
    label: "Ver temperaturas",
    inside: "Sensores, alertas e a tela do PC no celular",
    caption: "Ilustração dos sensores, com valores de exemplo.",
  },
  diagnostico: {
    label: "Achar o problema",
    inside: "Check-up, engasgos, gargalo e fichas das peças",
    caption: "Ilustração do check-up, com valores de exemplo.",
  },
  ferramentas: {
    label: "Limpar e organizar",
    inside: "Limpeza, pesquisa, atualizações e mais quatro",
    caption: "Ilustração da limpeza: só sai o que você revisou.",
  },
};

/** O `summary` de cada recurso em uma frase curta. Nada aqui diz mais do que ele. */
export const SHORT: Record<string, string> = {
  "modo-jogo": "Fecha o que pesa e ajusta energia e tela. Quando o jogo fecha, desfaz tudo.",
  "overlay-de-fps": "FPS, 1% low, temperatura e uso por cima do jogo, sem injetar nada.",
  "biblioteca-e-sessoes": "Seus jogos com capa, tempo jogado e o resumo de cada partida.",
  "perfis-compartilhaveis": "Mande num arquivo o perfil de um jogo, o overlay ou a aparência.",
  overclock: "Clock e energia da GPU NVIDIA, com o risco de cada ajuste marcado.",
  "otimizacao-do-windows": "Energia, mouse e telemetria, cada um com interruptor e caminho de volta.",
  "ajustes-da-placa": "O que está configurado no driver ao lado do que recomendamos para jogos.",
  "benchmark-e-stress": "Notas de CPU, GPU, memória e disco. O stress test para sozinho se esquentar.",
  "sensores-e-alertas": "Temperatura, clock, uso e ventoinhas de cada peça, com alertas.",
  "painel-no-celular": "Temperaturas e FPS no celular, pela rede de casa. É só ler o QR code.",
  "espelhar-no-celular": "Veja a tela do PC no celular e, se você permitir, use-o como mouse e teclado.",
  "check-up": "Uma nota para o PC em segundos, e cada item leva à correção.",
  "engasgos-e-gargalo": "Qual driver trava o sistema e o que limita o jogo: GPU, CPU, memória ou temperatura.",
  "fichas-do-hardware": "Processador, placa de vídeo, discos e rede em detalhe, com relatório do PC.",
  limpeza: "Mostra o motivo antes de apagar. Arquivo pessoal fica 7 dias na quarentena.",
  "busca-rapida": "Acha qualquer arquivo ou pasta enquanto você digita, até os ocultos.",
  "favoritos-e-atalhos": "Fixe no menu as páginas e os jogos que mais usa e troque os atalhos.",
  aparencia: "Escuro ou claro, cor de destaque, cantos, fonte e vidro do seu jeito.",
  atualizacoes: "Versões novas dos programas e dos drivers. Você escolhe o que atualizar.",
  "inicializacao-e-apps": "Desative o que abre com o Windows e instale os apps essenciais de uma vez.",
  "nitro-maker": "Para placas Arduino e ESP32: libera portas COM presas e resolve os drivers.",
};
