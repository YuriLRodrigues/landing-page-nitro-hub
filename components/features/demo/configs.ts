import type { RunConfig } from "./run-demo";
import type { SheetConfig } from "./sheet-demo";
import type { SwitchConfig } from "./switch-demo";

/**
 * O conteúdo das demonstrações. Nomes de botões, itens e caminhos são os do app 0.24 e dos textos de `lib/features`; os
 * números são de exemplo, e a legenda de cada uma diz isso.
 */
const EXAMPLE = "Demonstração com valores de exemplo: nada é lido nem mudado no seu PC.";

export const RUNS: Record<string, RunConfig> = {
  "modo-jogo": {
    path: "NITRO JOGOS › Modo jogo",
    caption: EXAMPLE,
    run: "JOGAR",
    undo: "VOLTAR AO NORMAL",
    readout: {
      idle: "mudanças no PC. Está tudo como você deixou.",
      busy: "mudanças temporárias no PC",
      done: "mudanças temporárias. Quando o jogo fecha, todas voltam.",
    },
    rows: [
      { name: "Programas em segundo plano", detail: "Menos os que você mantém, como o Discord", before: "7 abertos", after: "Só o Discord", amount: 1 },
      { name: "RAM e temporários", detail: "Antes de abrir o jogo", before: "Como estão", after: "Limpos", amount: 1 },
      { name: "Plano de energia", detail: "Só durante o jogo", before: "Equilibrado", after: "Alto desempenho", amount: 1 },
      { name: "Resolução", detail: "Só durante o jogo", before: "1920 × 1080", after: "1440 × 1080", amount: 1 },
      { name: "Taxa de atualização", detail: "Só durante o jogo", before: "60 Hz", after: "144 Hz", amount: 1 },
    ],
  },
  "check-up": {
    path: "NITRO HUB › Check-up",
    caption: "Demonstração com um PC de exemplo. O check-up do app só lê: nada muda sem você pedir.",
    run: "RODAR CHECK-UP",
    readout: { base: 100, idle: "Nota de 0 a 100", busy: "Conferindo, só lendo…", done: "Nota do PC. Dois itens pedem atenção, cada um com o botão que leva à correção." },
    rows: [
      { name: "Espaço nos discos", detail: "C: com 212 GB livres", after: "Ok" },
      { name: "Saúde dos SSDs", detail: "S.M.A.R.T. sem avisos", after: "Ok" },
      { name: "Temperaturas", detail: "Abaixo do limite nas últimas partidas", after: "Ok" },
      { name: "Driver de vídeo", detail: "Saiu uma versão mais nova", after: "Atualizar", tone: "warn", amount: -7 },
      { name: "Inicialização", detail: "9 programas abrem com o Windows", after: "Revisar", tone: "warn", amount: -11 },
      { name: "Ponto de restauração", detail: "Criado há 3 dias", after: "Ok" },
    ],
  },
  limpeza: {
    path: "NITRO FERRAMENTAS › Limpeza",
    caption: EXAMPLE,
    run: "ANALISAR",
    readout: { decimals: 1, unit: "GB", idle: "Analisar não apaga nada.", busy: "encontrados, sem apagar nada", done: "encontrados" },
    pick: {
      action: "LIMPAR MARCADOS",
      text: "marcados para limpar. O que é pessoal nunca vem marcado.",
      done: "saíram do caminho. O que foi para a quarentena pode ser restaurado por 7 dias.",
    },
    rows: [
      { name: "Temporários e caches", detail: "O Windows e os programas criam de novo", after: "6,4 GB", amount: 6.4, picked: true, applied: "Apagado" },
      { name: "Instaladores de driver", detail: "Sobraram em C:\\NVIDIA depois de instalar", after: "2,1 GB", amount: 2.1, picked: true, applied: "Apagado" },
      { name: "Downloads antigos", detail: "Sem uso há mais de 12 meses", after: "11,8 GB", amount: 11.8, applied: "Em quarentena" },
      { name: "Duplicados", detail: "Conteúdo idêntico, byte a byte", after: "4,3 GB", amount: 4.3, applied: "Em quarentena" },
      { name: "Sobras de programas", detail: "Podem ter saves: marque só o que reconhece", after: "1,2 GB", amount: 1.2, tone: "warn", applied: "Em quarentena" },
    ],
  },
  atualizacoes: {
    path: "NITRO FERRAMENTAS › Atualizações",
    caption: "Demonstração com programas e versões de exemplo.",
    run: "PROCURAR ATUALIZAÇÕES",
    readout: { idle: "Clique para procurar.", busy: "versões novas", done: "versões novas" },
    pick: { action: "ATUALIZAR SELECIONADOS", text: "selecionados. Nada vem marcado: escolha na lista.", done: "atualizados, um de cada vez." },
    rows: [
      { name: "Navegador", detail: "Programa, pelo winget", after: "131.0 → 132.0", amount: 1, applied: "Atualizado" },
      { name: "Compactador de arquivos", detail: "Programa, pelo winget", after: "24.08 → 24.09", amount: 1, applied: "Atualizado" },
      { name: "Bate-papo", detail: "Programa, pelo winget", after: "1.0.91 → 1.0.94", amount: 1, applied: "Atualizado" },
      { name: "Driver de vídeo", detail: "Do servidor oficial, com a assinatura conferida", after: "566.14 → 566.36", amount: 1, applied: "Precisa reiniciar" },
      { name: "Driver de rede", detail: "Pelo Windows Update", after: "10.68 → 10.72", amount: 1, applied: "Atualizado" },
    ],
  },
  "engasgos-e-gargalo": {
    path: "NITRO DESEMPENHO › Engasgos",
    caption: "Demonstração com medidas de exemplo. A causa e os drivers mudam de um PC para o outro.",
    run: "MEDIR",
    readout: {
      mode: "max",
      unit: "µs",
      idle: "Mede quanto cada driver segura o sistema.",
      busy: "de latência no pior driver até agora",
      done: "no driver da rede: é a causa provável do engasgo. Atualize esse driver primeiro.",
      tone: "warn",
    },
    rows: [
      { name: "nvlddmkm.sys", detail: "Placa de vídeo", after: "180 µs", amount: 180, bar: 0.1 },
      { name: "dxgkrnl.sys", detail: "Gráficos do Windows", after: "95 µs", amount: 95, bar: 0.05 },
      { name: "ndis.sys", detail: "Rede", after: "1.840 µs", amount: 1840, bar: 0.96, tone: "warn" },
      { name: "storport.sys", detail: "Discos", after: "120 µs", amount: 120, bar: 0.07 },
      { name: "HDAudBus.sys", detail: "Áudio", after: "60 µs", amount: 60, bar: 0.03 },
    ],
  },
  "nitro-maker": {
    path: "NITRO MAKER › Portas COM",
    caption: "Demonstração com portas de exemplo.",
    run: "LIBERAR NÚMEROS COM PRESOS",
    undo: "DESFAZER LIBERAÇÃO",
    readout: { idle: "números COM livres de novo", busy: "números COM livres de novo", done: "números COM livres de novo. As placas conectadas ficam como estão." },
    rows: [
      { name: "COM3", detail: "Arduino Uno, com chip CH340", before: "Conectada", after: "Conectada" },
      { name: "COM4", detail: "Nenhum aparelho: só o registro antigo", before: "Presa", after: "Livre", amount: 1, tone: "ok" },
      { name: "COM5", detail: "ESP32, com chip CP2102", before: "Conectada", after: "Conectada" },
      { name: "COM7", detail: "Nenhum aparelho: só o registro antigo", before: "Presa", after: "Livre", amount: 1, tone: "ok" },
      { name: "COM11", detail: "Nenhum aparelho: só o registro antigo", before: "Presa", after: "Livre", amount: 1, tone: "ok" },
    ],
  },
};

export const SWITCHES: Record<string, SwitchConfig> = {
  "otimizacao-do-windows": {
    path: "NITRO FERRAMENTAS › Otimização",
    caption: "Demonstração: mexa à vontade, nada muda no seu PC.",
    tabs: [
      {
        label: "Ajustes",
        kind: "switch",
        reset: "RESTAURAR ORIGINAIS",
        count: { one: "ajuste ligado", many: "ajustes ligados", none: "Nenhum ajuste ligado: o Windows está como veio." },
        rows: [
          { name: "Plano de energia: Alto desempenho", detail: "A energia para de segurar o clock" },
          { name: "Desativar gravação em segundo plano", detail: "O Game DVR deixa de gravar durante o jogo" },
          { name: "Desligar aceleração do mouse", detail: "O mesmo movimento dá sempre a mesma mira" },
          { name: "Manter todos os núcleos da CPU acordados", detail: "Sem core parking" },
          { name: "Desligar a telemetria do Windows", detail: "Menos coisa rodando em segundo plano" },
        ],
      },
    ],
  },
  "inicializacao-e-apps": {
    path: "NITRO FERRAMENTAS",
    caption: "Demonstração com programas de exemplo.",
    tabs: [
      {
        label: "Inicialização",
        kind: "switch",
        reset: "Voltar como estava",
        count: { one: "programa abre com o Windows", many: "programas abrem com o Windows", none: "Nada abre junto com o Windows." },
        rows: [
          { name: "Loja de jogos", detail: "Abre só quando você for jogar", on: true },
          { name: "Bate-papo", detail: "Mensagens e chamadas", on: true },
          { name: "Atualizador de programas", detail: "Verifica versões novas o tempo todo", on: true },
          { name: "Pasta na nuvem", detail: "Sincroniza seus arquivos", on: true },
          { name: "Música", detail: "Fica na bandeja, perto do relógio", on: true },
        ],
      },
      {
        label: "Instalar apps",
        kind: "check",
        reset: "Desmarcar tudo",
        count: { one: "app para instalar de uma vez", many: "apps para instalar de uma vez", none: "Marque o que quer instalar." },
        rows: [
          { name: "Steam", detail: "Versão oficial, pelo winget" },
          { name: "Chrome", detail: "Versão oficial, pelo winget" },
          { name: "Discord", detail: "Versão oficial, pelo winget" },
          { name: "7-Zip", detail: "Versão oficial, pelo winget" },
          { name: "VLC", detail: "Versão oficial, pelo winget" },
        ],
      },
    ],
  },
  "perfis-compartilhaveis": {
    path: "Exportar e importar perfil",
    caption: "Demonstração com um perfil de exemplo.",
    tabs: [
      {
        label: "Quem manda",
        kind: "check",
        reset: "Voltar como estava",
        count: { one: "parte no arquivo .nitroperfil", many: "partes no arquivo .nitroperfil", none: "Marque pelo menos uma parte." },
        rows: [
          { name: "Jogo", detail: "Configurações, sem o .exe nem as pastas", on: true },
          { name: "Desempenho", detail: "Energia e prioridade", on: true },
          { name: "Telas", detail: "Resolução e taxa de atualização" },
          { name: "Overlay", detail: "Itens, cores e posição", on: true },
          { name: "Aparência", detail: "Tema, cor e vidro" },
          { name: "Overclock", detail: "Ajustes da sua placa de vídeo" },
        ],
      },
      {
        label: "Quem recebe",
        kind: "check",
        reset: "Voltar como estava",
        count: { one: "parte para importar", many: "partes para importar", none: "Nada será importado." },
        rows: [
          { name: "Jogo", detail: "Configurações do perfil", on: true },
          { name: "Desempenho", detail: "Energia e prioridade", on: true },
          { name: "Overlay", detail: "Itens, cores e posição", on: true },
          { name: "Overclock", detail: "Feito em outra placa de vídeo", flag: "Risco" },
          { name: "Argumentos de inicialização", detail: "Têm comandos: leia antes de aceitar", flag: "Risco" },
        ],
      },
    ],
  },
};

/** Frametime de exemplo: constante, com engasgos nos pontos pedidos. */
const frametime = (level: number, hitches: number[]) =>
  Array.from({ length: 90 }, (_, i) => level + Math.sin(i * 1.9) * 0.02 + Math.sin(i / 6) * 0.03 + (hitches.includes(i) ? 0.55 : 0));

const NVIDIA_3D = "Painel de Controle NVIDIA › Gerenciar as configurações 3D";

export const SHEETS: Record<string, SheetConfig> = {
  "ajustes-da-placa": {
    path: "NITRO DESEMPENHO › Ajustes da placa",
    caption: "Demonstração com configurações de exemplo. No app, a página só lê e mostra o caminho para mudar.",
    pickLabel: "Onde fica o ajuste",
    columns: ["Atual", "Recomendado"],
    tabs: [
      {
        label: "NVIDIA",
        figure: { value: "2", tone: "warn", text: "podem melhorar. O caminho de cada um está embaixo do nome." },
        rows: [
          { label: "Modo de baixa latência", value: "Desligado", other: "Ligado", tone: "warn", hint: NVIDIA_3D },
          { label: "Gerenciamento de energia", value: "Desempenho máximo", other: "Normal", tone: "warn", hint: `${NVIDIA_3D}. Desempenho máximo, só nos jogos que precisam` },
          { label: "Sincronização vertical", value: "Aplicativo 3D", other: "Aplicativo 3D", tone: "ok" },
          { label: "Taxa máxima de quadros", value: "Desligado", other: "Desligado", tone: "ok" },
        ],
      },
      {
        label: "AMD",
        figure: { value: "4", text: "para conferir no app da AMD, com o caminho de cada um." },
        rows: [
          { label: "Radeon Anti-Lag", value: "Confira", other: "Ligado", hint: "AMD Software › Jogos › Gráficos" },
          { label: "AMD FreeSync", value: "Confira", other: "Ligado", hint: "AMD Software › Jogos › Tela" },
          { label: "Radeon Enhanced Sync", value: "Confira", other: "Desligado", hint: "AMD Software › Jogos › Gráficos" },
          { label: "Atualização vertical", value: "Confira", other: "O jogo decide", hint: "AMD Software › Jogos › Gráficos" },
        ],
      },
      {
        label: "Windows",
        figure: { value: "1", tone: "warn", text: "pode melhorar: a tela aceita mais do que está usando." },
        rows: [
          { label: "Taxa de atualização", value: "60 Hz", other: "144 Hz", tone: "warn", hint: "Configurações › Sistema › Tela › Tela avançada" },
          { label: "Modo de Jogo", value: "Ligado", other: "Ligado", tone: "ok" },
          { label: "Gravação contínua", value: "Desligada", other: "Desligada", tone: "ok" },
        ],
      },
    ],
  },
  "biblioteca-e-sessoes": {
    path: "NITRO JOGOS › Sessões",
    caption: "Demonstração com duas partidas de exemplo do mesmo jogo.",
    pickLabel: "Partida",
    columns: ["Esta partida", "Sua média"],
    tabs: [
      {
        label: "Ontem à noite",
        figure: { value: "8%", tone: "warn", text: "pior que a sua média de FPS. Motivo provável: a GPU esquentou e reduziu o clock." },
        trace: frametime(0.28, [21, 22, 47, 63, 64, 80]),
        rows: [
          { label: "FPS médio", value: "138", other: "150", tone: "warn" },
          { label: "1% low", value: "84", other: "112", tone: "warn" },
          { label: "Engasgos", value: "6", other: "2", tone: "warn" },
          { label: "Temperatura da GPU", value: "86 °C", other: "74 °C", tone: "warn" },
        ],
      },
      {
        label: "Sábado",
        figure: { value: "2%", tone: "ok", text: "melhor que a sua média de FPS. Nada fora do normal nesta partida." },
        trace: frametime(0.24, [55]),
        rows: [
          { label: "FPS médio", value: "153", other: "150", tone: "ok" },
          { label: "1% low", value: "118", other: "112", tone: "ok" },
          { label: "Engasgos", value: "1", other: "2", tone: "ok" },
          { label: "Temperatura da GPU", value: "72 °C", other: "74 °C", tone: "ok" },
        ],
      },
    ],
  },
  "fichas-do-hardware": {
    path: "NITRO HUB › Sistema",
    caption: "Demonstração com as peças de um PC de exemplo.",
    pickLabel: "Peça",
    tabs: [
      {
        label: "Processador",
        figure: { value: "5,4", unit: "GHz", text: "de clock agora, no núcleo mais rápido." },
        rows: [
          { label: "Nome", value: "AMD Ryzen 7 7700X" },
          { label: "Codinome", value: "Raphael" },
          { label: "Litografia", value: "5 nm" },
          { label: "Núcleos", value: "8 núcleos, 16 threads" },
          { label: "Cache L3", value: "32 MB" },
          { label: "AVX e AVX2", value: "Tem os dois", tone: "ok" },
        ],
      },
      {
        label: "Barramento PCIe",
        figure: { value: "x8", tone: "warn", text: "A placa de vídeo usa metade das pistas. Confira se ela está no slot de cima e bem encaixada." },
        rows: [
          { label: "Placa de vídeo", value: "PCIe 4.0 x8", tone: "warn", hint: "Aceita PCIe 4.0 x16" },
          { label: "SSD NVMe", value: "PCIe 4.0 x4", tone: "ok", hint: "Na velocidade máxima dele" },
        ],
      },
      {
        label: "Discos",
        figure: { value: "97%", tone: "ok", text: "de vida no SSD principal, pelo S.M.A.R.T." },
        rows: [
          { label: "SSD NVMe, 1 TB", value: "Saudável", tone: "ok", hint: "41 °C, 97% de vida" },
          { label: "HD, 2 TB", value: "Atenção", tone: "warn", hint: "Setores realocados: faça cópia do que importa" },
        ],
      },
      {
        label: "Rede",
        figure: { value: "38", unit: "ms", tone: "warn", text: "só até o roteador. O lag vem do Wi-Fi, não do provedor." },
        rows: [
          { label: "Até o roteador", value: "38 ms", tone: "warn", hint: "No cabo, costuma ficar perto de 1 ms" },
          { label: "Até o provedor", value: "+6 ms", tone: "ok" },
          { label: "Até a internet", value: "+9 ms", tone: "ok" },
        ],
      },
    ],
  },
};
