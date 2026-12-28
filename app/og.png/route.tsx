import { renderOgImage } from "@/lib/og-image";

/** Imagem de prévia ao compartilhar o link (WhatsApp, Discord, redes). Gerada no build; os metadados ficam em app/layout.tsx. */
export const dynamic = "force-static";

export function GET() {
  return renderOgImage({
    title: "Cada frame conta.",
    subtitle: "Veja o FPS e as temperaturas no jogo, ache o que está travando e prepare o PC para jogar com um clique.",
    footer: ["App grátis", "Windows 11 e 10", "em português"],
    titleSize: 104,
  });
}
