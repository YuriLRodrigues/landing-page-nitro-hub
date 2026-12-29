/** Só alguns recursos dependem do hardware: o nome do recurso e o que ele pede. */
const OPTIONAL = [
  { label: "Temperatura da CPU", value: "Driver gratuito PawnIO. O app avisa e oferece instalar pelo winget." },
  { label: "Overclock da GPU", value: "Placa NVIDIA, de mesa ou de notebook." },
  { label: "Benchmark de ray tracing", value: "RTX 20, Radeon RX 6000 ou mais novas, ou Intel Arc." },
  { label: "Modos térmicos", value: "Notebooks Dell e Alienware." },
];

/** O que o PC precisa ter. */
export function Requirements() {
  return (
    <div className="mt-16 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
      <div>
        <h3 className="text-[clamp(1.75rem,3.6vw,3rem)] type-display">Roda no seu PC?</h3>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty text-muted-foreground">
          Com <strong className="font-semibold text-foreground">Windows 10 ou 11 de 64 bits</strong>, roda. Vale placa NVIDIA, AMD ou Intel, e o .NET já vem dentro do app. Só é
          preciso aceitar o pedido de administrador ao abrir.
        </p>
      </div>
      <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
        {OPTIONAL.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-lg font-bold">{label}</dt>
            <dd className="mt-1 leading-relaxed text-pretty text-muted-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
