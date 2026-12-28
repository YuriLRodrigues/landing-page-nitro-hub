import { ImageResponse } from "next/og";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Tamanho padrão das prévias de link (WhatsApp, Discord, redes). */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Metadados de uma imagem de prévia gerada por uma rota og.png. As imagens saem com extensão de propósito: o GitHub
 * Pages escolhe o tipo do arquivo pela extensão, e sem ela WhatsApp, Discord e LinkedIn podem ignorar a prévia.
 */
export function ogImage(url: string, alt: string) {
  return [{ url, alt, type: "image/png", ...OG_SIZE }];
}

const logo = await readFile(join(process.cwd(), "public/logo.png"));
const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

/** O anel de chamas do topo da página, parado: azul na base, violeta na ponta e um engasgo em amarelo. */
function ringSrc() {
  const flames = Array.from({ length: 120 }, (_, i) => {
    const late = i === 38;
    const length = late ? 78 : 24 + 8 * Math.sin(i * 1.7) + 6 * Math.sin(i * 0.61);
    const angle = (i / 120) * Math.PI * 2;
    const at = (r: number) => `${(300 + Math.cos(angle) * r).toFixed(1)} ${(300 + Math.sin(angle) * r).toFixed(1)}`;
    return `<path d="M${at(200)}L${at(200 + length)}" stroke="${late ? "#ffbd4a" : "url(#g)"}"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="300" cy="300" r="240"><stop offset=".833" stop-color="#cbe9ff"/><stop offset=".88" stop-color="#63b3ff"/><stop offset="1" stop-color="#7c6cff"/></radialGradient></defs><g stroke-width="5.5" stroke-linecap="round">${flames.join("")}</g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

type OgImageProps = {
  title: string;
  subtitle: string;
  /** Linha de baixo, na cor de destaque (separada por "·"). */
  footer: string[];
  /** Tamanho do título: os guias têm títulos mais longos. */
  titleSize?: number;
};

/** Mesmo desenho para a página inicial e os guias: logo, título grande, subtítulo e uma linha de destaque. */
export function renderOgImage({ title, subtitle, footer, titleSize = 80 }: OgImageProps) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        backgroundColor: "#08080f",
        color: "#eeeef6",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse só aceita <img> */}
      <img src={ringSrc()} width={620} height={620} alt="" style={{ position: "absolute", right: -230, top: -230 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse só aceita <img> */}
        <img src={logoSrc} width={84} height={84} alt="" />
        <div style={{ display: "flex", fontSize: 52, letterSpacing: 6 }}>NITRO HUB</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", fontSize: titleSize, lineHeight: 1.05, letterSpacing: -2, maxWidth: 860 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 32, lineHeight: 1.35, color: "#a9abc0", maxWidth: 940 }}>{subtitle}</div>
      </div>

      <div style={{ display: "flex", gap: 28, fontSize: 28, color: "#cbe9ff" }}>
        {footer.flatMap((item, index) => [
          index > 0 ? (
            <div key={`sep-${index}`} style={{ display: "flex", color: "#63b3ff" }}>
              ·
            </div>
          ) : null,
          <div key={item} style={{ display: "flex" }}>
            {item}
          </div>,
        ])}
      </div>
    </div>,
    { ...OG_SIZE },
  );
}
