import { Container } from "@/components/ui/container";
import { SectionTitle } from "@/components/ui/section-title";

const REQUIRED = [
  { label: "Sistema", value: "Windows 10 ou 11, de 64 bits" },
  { label: "Permissão", value: "Administrador. O app pede ao abrir" },
  { label: ".NET", value: "Não precisa instalar: já vem dentro do app" },
];

const OPTIONAL = [
  { label: "Temperatura da CPU", value: "Driver gratuito PawnIO. O app oferece instalar" },
  { label: "Overclock da GPU", value: "Placa NVIDIA, de mesa ou de notebook" },
  { label: "Benchmark de ray tracing", value: "RTX 20, Radeon RX 6000 ou mais novas, ou Intel Arc" },
  { label: "Modos térmicos", value: "Notebooks Dell e Alienware" },
];

function SpecList({ title, items }: { title: string; items: { label: string; value: string }[] }) {
  return (
    <div>
      <h3 className="text-lg font-bold">{title}</h3>
      <dl className="mt-3">
        {items.map(({ label, value }) => (
          <div key={label} className="grid gap-x-6 gap-y-1 border-t border-border py-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="font-semibold">{label}</dt>
            <dd className="leading-relaxed text-muted-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function RequirementsSection() {
  return (
    <section aria-labelledby="requirements-title" className="border-t border-border py-20 sm:py-28">
      <Container>
        <SectionTitle
          id="requirements-title"
          title="Roda no seu PC?"
          description="Se ele tem Windows 10 ou 11 de 64 bits, roda, com placa NVIDIA, AMD ou Intel. Só alguns recursos dependem do hardware."
        />
        <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <SpecList title="Para usar" items={REQUIRED} />
          <SpecList title="Para alguns recursos" items={OPTIONAL} />
        </div>
      </Container>
    </section>
  );
}
