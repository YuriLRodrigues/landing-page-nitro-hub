import type { ReactNode } from "react";

import { OverlayStudio } from "@/components/mockups/overlay-studio";

import { RUNS, SHEETS, SWITCHES } from "./configs";
import { KeysDemo } from "./keys-demo";
import { SensorsDemo, StressDemo } from "./live-demo";
import { LookDemo } from "./look-demo";
import { MirrorDemo } from "./mirror-demo";
import { PhoneDemo } from "./phone-demo";
import { RunDemo } from "./run-demo";
import { SearchDemo } from "./search-demo";
import { SheetDemo } from "./sheet-demo";
import { SwitchDemo } from "./switch-demo";
import { TuneDemo } from "./tune-demo";

const OWN: Record<string, ReactNode> = {
  "overlay-de-fps": <OverlayStudio />,
  overclock: <TuneDemo />,
  "benchmark-e-stress": <StressDemo />,
  "sensores-e-alertas": <SensorsDemo />,
  "painel-no-celular": <PhoneDemo />,
  "espelhar-no-celular": <MirrorDemo />,
  "busca-rapida": <SearchDemo />,
  "favoritos-e-atalhos": <KeysDemo />,
  aparencia: <LookDemo />,
};

/** A demonstração de um recurso. Recurso novo sem demonstração quebra o build, para nenhuma página sair sem visual. */
export function FeatureDemo({ slug }: { slug: string }) {
  const run = RUNS[slug];
  const switches = SWITCHES[slug];
  const sheet = SHEETS[slug];
  if (run) {
    return <RunDemo config={run} />;
  }
  if (switches) {
    return <SwitchDemo config={switches} />;
  }
  if (sheet) {
    return <SheetDemo config={sheet} />;
  }
  if (!OWN[slug]) {
    throw new Error(`Falta a demonstração do recurso "${slug}" em components/features/demo.`);
  }
  return OWN[slug];
}
