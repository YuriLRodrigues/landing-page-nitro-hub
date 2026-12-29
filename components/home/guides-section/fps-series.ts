/** Uma partida de exemplo: o tempo de cada quadro, em ms. Sempre igual, para o servidor e o navegador desenharem o mesmo. */
const COUNT = 240;
let seed = 11;
const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Os engasgos: em que quadro caem e quanto duram. */
const HITCHES: Record<number, number> = { 58: 17, 59: 12, 131: 24, 132: 19, 133: 11, 201: 15 };

export const FRAMES = Array.from({ length: COUNT }, (_, i) => 6.9 + Math.sin(i / 17) * 0.55 + Math.sin(i / 5.3) * 0.25 + next() * 0.7 + (HITCHES[i] ?? 0));

const mean = (list: number[]) => list.reduce((sum, ms) => sum + ms, 0) / list.length;
export const fps = (ms: number) => Math.round(1000 / ms);

/** A mesma conta do guia: o 1% low é a média do 1% de quadros mais lentos. */
export const AVERAGE = fps(mean(FRAMES));
export const LOW = fps(mean([...FRAMES].sort((a, b) => b - a).slice(0, Math.ceil(COUNT / 100))));
export const WORST = FRAMES.indexOf(Math.max(...FRAMES));
