import { useSyncExternalStore } from "react";

export type ItemId = "fps" | "ms" | "low" | "graph" | "gpu" | "cpu" | "ram";
export type OverlayLook = { items: readonly ItemId[]; color: string; layout: "vertical" | "horizontal"; hidden: boolean };

export const OVERLAY_COLORS = [
  { name: "Violeta", value: "#b7aeff" },
  { name: "Azul", value: "#7cc4ff" },
  { name: "Verde", value: "#5fe3a1" },
  { name: "Amarelo", value: "#ffd166" },
];

const INITIAL: OverlayLook = { items: ["fps", "ms", "low", "graph", "gpu", "cpu"], color: "#b7aeff", layout: "vertical", hidden: false };

let look = INITIAL;
const listeners = new Set<() => void>();

export function changeOverlay(change: Partial<OverlayLook>) {
  look = { ...look, ...change };
  listeners.forEach((listener) => listener());
}

export const toggleItem = (id: ItemId) => changeOverlay({ items: look.items.includes(id) ? look.items.filter((item) => item !== id) : [...look.items, id] });

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** A aparência do overlay é uma só: o que a pessoa monta na demonstração vale também para o overlay da própria página. */
export const useOverlayLook = () =>
  useSyncExternalStore(
    subscribe,
    () => look,
    () => INITIAL,
  );
