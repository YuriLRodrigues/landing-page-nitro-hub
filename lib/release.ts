import { LINKS } from "@/lib/links";

export type LatestRelease = { version: string; setupSize: number; date: string };

/**
 * Versão e tamanho do instalador oficial, lidos no build do version.json da release "latest" (o mesmo arquivo que a
 * atualização automática do app usa). Se o GitHub não responder, a página mostra só o link.
 */
export async function getLatestRelease(): Promise<LatestRelease | null> {
  try {
    const res = await fetch(LINKS.versionJson, { cache: "force-cache" });
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as Partial<LatestRelease>;
    if (typeof data.version !== "string") {
      return null;
    }
    return { version: data.version, setupSize: Number(data.setupSize) || 0, date: String(data.date ?? "") };
  } catch {
    return null;
  }
}
