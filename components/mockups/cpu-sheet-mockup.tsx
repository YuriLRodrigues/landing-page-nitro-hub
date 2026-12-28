import { MockupFrame } from "./mockup-frame";

const SPECS = [
  ["Nome", "AMD Ryzen 7 7700X"],
  ["Codinome", "Raphael"],
  ["Litografia", "5 nm + 6 nm de E/S"],
  ["Núcleos", "8 núcleos, 16 threads"],
  ["Clock agora", "5.400 MHz (× 54)"],
  ["Cache L3", "32 MB"],
] as const;

const PCIE_LINKS = [
  { device: "Placa de vídeo", link: "PCIe 4.0 x16" },
  { device: "SSD NVMe", link: "PCIe 4.0 x4" },
];

export function CpuSheetMockup() {
  return (
    <MockupFrame
      title="Sistema › Processador"
      caption="Ilustração da ficha do processador e do barramento PCIe: codinome, litografia, clock e a ligação da placa de vídeo e do SSD."
    >
      <dl className="divide-y divide-border type-data">
        {SPECS.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2.5 first:pt-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-6 space-y-2.5">
        {PCIE_LINKS.map(({ device, link }) => (
          <li key={device} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-background/70 px-4 py-3 type-data">
            <span>{device}</span>
            <span className="font-semibold">
              {link} <span className="ml-1.5 text-ok">no máximo</span>
            </span>
          </li>
        ))}
      </ul>
    </MockupFrame>
  );
}
