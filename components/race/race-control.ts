type FrameListener = (ms: number) => void;

/** O que muda na corrida enquanto ela roda. Fica fora do React para não redesenhar nada a cada frame. */
export class RaceControl {
  /** 1 com o PC cheio de programas, 0 com ele livre. Só apaga a cena e agita o gráfico: o desenho nunca engasga. */
  load = 0;
  private readonly listeners = new Set<FrameListener>();

  /** Recebe os tempos de quadro do gráfico, em ms. */
  listen(listener: FrameListener): () => void {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  /** Um ponto novo no gráfico, de exemplo: picos com o PC cheio, linha reta com ele livre. */
  sample() {
    const spike = this.load > 0.5 && Math.random() < 0.2 ? 14 + Math.random() * 34 : 0;
    const ms = 7 + Math.random() * (0.5 + this.load * 2) + spike;
    this.listeners.forEach((listener) => listener(ms));
  }
}
