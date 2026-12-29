import { cva, type VariantProps } from "class-variance-authority";

/** Botões em pílula, como a barra do app. Usado em links (`<a>`) e botões. */
export const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full border font-bold whitespace-nowrap font-stretch-semi-expanded transition-[background-color,border-color,color,box-shadow,scale] duration-200 ease-ui select-none active:scale-[0.97] active:duration-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** A luz azul embaixo é a chama-piloto: acende mais ao passar o ponteiro. */
        primary:
          "border-white/15 bg-primary-strong text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_32px_-10px_var(--flame)] hover:bg-[#6d5dfa] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_12px_44px_-6px_var(--flame)]",
        outline: "border-foreground/20 bg-background/60 text-foreground hover:border-flame/60 hover:bg-flame/10",
      },
      size: {
        sm: "h-10 px-4 text-sm [&_svg]:size-4",
        md: "h-11 px-5 text-sm [&_svg]:size-4",
        lg: "h-14 px-7 text-base [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
