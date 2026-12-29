/**
 * Mostra o site estático de out/ como o GitHub Pages: no mesmo prefixo do build (NEXT_PUBLIC_BASE_PATH), com gzip e com a
 * página 404. Só aceita conexões deste PC. Uso: `pnpm preview` (porta 3021) ou `pnpm preview -- 4000`.
 */
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";

const args = process.argv.slice(2).filter((arg) => arg !== "--");
const port = Number(args[0] ?? 3021);
const root = resolve(args[1] ?? "out");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const COMPRESSED = new Set([".html", ".js", ".css", ".json", ".txt", ".xml", ".webmanifest", ".svg"]);

/** O prefixo está no próprio build: o endereço do primeiro arquivo de _next/ citado na página inicial. */
const home = await readFile(join(root, "index.html"), "utf8").catch(() => {
  console.error(`Não achei ${join(root, "index.html")}. Rode "pnpm build" antes.`);
  process.exit(1);
});
const base = home.match(/"([^"]*)\/_next\//)?.[1] ?? "";

async function fileFor(pathname) {
  const path = resolve(join(root, normalize(pathname)));
  if (path !== root && !path.startsWith(root + sep)) {
    return null;
  }
  const info = await stat(path).catch(() => null);
  return info?.isDirectory() ? join(path, "index.html") : path;
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (base && (url.pathname === "/" || url.pathname === base)) {
    res.writeHead(302, { location: `${base}/` }).end();
    return;
  }

  let status = 200;
  let file = null;
  try {
    file = url.pathname.startsWith(`${base}/`) ? await fileFor(decodeURIComponent(url.pathname.slice(base.length))) : null;
  } catch {
    // Endereço malformado: cai na 404.
  }
  let body = file ? await readFile(file).catch(() => null) : null;
  if (!body || !file) {
    status = 404;
    file = join(root, "404.html");
    body = await readFile(file).catch(() => null);
  }
  if (!body) {
    // No meio de um build a pasta some por instantes: avisa e continua de pé.
    res.writeHead(503, { "retry-after": "5", "content-type": "text/plain; charset=utf-8" }).end("Gerando o site. Atualize em alguns segundos.");
    return;
  }

  const type = extname(file);
  const headers = { "content-type": TYPES[type] ?? "application/octet-stream", "cache-control": "no-store" };
  if (COMPRESSED.has(type) && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "")) {
    body = gzipSync(body);
    headers["content-encoding"] = "gzip";
  }
  res.writeHead(status, { ...headers, "content-length": body.length });
  res.end(req.method === "HEAD" ? undefined : body);
}).listen(port, "127.0.0.1", () => console.log(`Prévia em http://127.0.0.1:${port}${base}/`));
