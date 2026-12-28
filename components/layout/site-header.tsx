import Link from "next/link";

import { NitroLogo, NitroWordmark } from "@/components/brand/nitro-logo";
import { DownloadLink } from "@/components/home/download-link";
import { GitHubIcon } from "@/components/icons/github-icon";

import { LINKS } from "@/lib/links";
import { NAV_LINKS } from "@/lib/navigation";

import { FeatureNav } from "./feature-nav";
import { MobileMenu } from "./mobile-menu";
import { RecursosMenu } from "./recursos-menu";

/** Barra flutuante em pílula. O `<a>` puro não recebe o prefixo do GitHub Pages: links internos usam sempre `next/link`. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-5">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-full border border-border bg-background/80 pr-3 pl-3.5 shadow-[inset_0_1px_0_rgb(220_225_255/0.09),0_18px_40px_-24px_#000] backdrop-blur-xl backdrop-saturate-150">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-full pr-2" aria-label="NITRO HUB, voltar ao início">
          <NitroLogo size={38} />
          <NitroWordmark className="text-[1.05rem] whitespace-nowrap sm:text-lg" />
        </Link>

        <nav aria-label="Seções da página" className="hidden items-center gap-1 lg:flex">
          <RecursosMenu>
            <FeatureNav className="grid gap-x-6 gap-y-6 lg:grid-cols-3" />
          </RecursosMenu>
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-full px-4 py-2 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={LINKS.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground sm:flex"
            aria-label="NITRO HUB no GitHub: versões e novidades (abre em nova aba)"
          >
            <GitHubIcon className="size-5" />
          </a>
          <DownloadLink size="sm" label="Baixar" className="max-[25rem]:px-3.5 max-[25rem]:[&_svg]:hidden" />
          <MobileMenu>
            <FeatureNav className="space-y-5" />
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
