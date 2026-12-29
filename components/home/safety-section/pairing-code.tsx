"use client";

import { useState } from "react";

import { Eye, MousePointer2, RefreshCw } from "lucide-react";

/** Sem 0/O nem 1/I, para não confundir na leitura. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LENGTH = 8;

const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(LENGTH)), (n) => ALPHABET[n % ALPHABET.length]).join("");

/** O código que libera o celular: 8 caracteres, um novo a cada conexão. */
export function PairingCode() {
  const [code, setCode] = useState("K7M4Q2XR");
  const [turn, setTurn] = useState(0);

  return (
    <div className="mt-5">
      <div className="flex items-center gap-1 sm:gap-1.5">
        <p className="sr-only" aria-live="polite">{`Código de exemplo: ${[...code].join(" ")}`}</p>
        {[...code].map((char, index) => (
          <span
            // o código novo refaz a peça e roda a entrada de novo
            key={`${turn}-${index}`}
            className="grid aspect-4/5 min-w-0 flex-1 place-items-center rounded-lg bg-[linear-gradient(180deg,#2b2940,#1d1c2e_49%,#151423_50%,#201f33)] text-lg font-bold inset-ring inset-ring-white/8 sm:text-xl lg:text-lg lg:nth-[4]:mr-1.5"
            aria-hidden
          >
            <span className={turn ? "animate-flap" : undefined} style={{ animationDelay: `${index * 45}ms` }}>
              {char}
            </span>
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>Vale 2 minutos</span>
        <button
          type="button"
          onClick={() => {
            setCode(newCode());
            setTurn((n) => n + 1);
          }}
          className="group inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-primary-soft transition-colors hover:text-white"
        >
          <RefreshCw className="size-4 transition-[rotate] duration-500 ease-ui group-hover:rotate-180" aria-hidden />
          Nova conexão
        </button>
      </div>
      <ul className="mt-2 space-y-2.5 border-t border-white/7 pt-4 text-[0.9375rem]">
        <li className="flex items-center gap-2.5">
          <Eye className="size-4 text-muted-foreground" aria-hidden />
          Ver a tela
          <span className="ml-auto text-sm text-muted-foreground">Você escolhe</span>
        </li>
        <li className="flex items-center gap-2.5">
          <MousePointer2 className="size-4 text-muted-foreground" aria-hidden />
          Mouse e teclado
          <span className="ml-auto text-sm text-muted-foreground">Desligado</span>
          <span className="relative h-5.5 w-10 rounded-full bg-white/12" aria-hidden>
            <span className="absolute top-0.75 left-0.75 size-4 rounded-full bg-white/70" />
          </span>
        </li>
      </ul>
    </div>
  );
}
