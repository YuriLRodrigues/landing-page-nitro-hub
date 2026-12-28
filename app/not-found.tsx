import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/layout/page-hero";
import { buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <PageHero id="not-found-title" title="Esta página não existe" text="O endereço pode ter mudado ou sido digitado errado. Os recursos e os guias continuam no lugar.">
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
          Ir para o início
        </Link>
        <Link href="/recursos" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
          Ver os recursos
        </Link>
      </div>
    </PageHero>
  );
}
