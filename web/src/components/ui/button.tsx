// Bouton façon shadcn/ui (cva + Slot), aux couleurs « Brume ».
// Trois hauteurs seulement : petit 32 px, normal 40 px, grand 46 px. Les boutons-icônes ont la même hauteur que leurs voisins.
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const variantesBouton = cva(
  "inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full border font-medium tracking-[0.04em] outline-none " +
    "transition-[background-color,border-color,transform,box-shadow,color] duration-200 ease-[cubic-bezier(.22,1,.36,1)] " +
    "focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,.45)] disabled:pointer-events-none disabled:opacity-55 active:scale-[0.98] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        plein: "border-white/95 bg-white/92 text-encre sans-ombre-texte shadow-bouton hover:-translate-y-px hover:bg-white",
        verre: "bouton-verre text-white hover:-translate-y-px",
        danger: "bouton-verre bouton-danger text-white hover:-translate-y-px",
        actif: "border-white/55 bg-[rgba(255,190,205,.5)] text-white hover:bg-[rgba(255,190,205,.6)]",
        fantome: "border-transparent bg-transparent text-white/85 hover:bg-white/14 hover:text-white",
      },
      taille: {
        petit: "h-8 px-3.5 text-[11.5px] [&_svg]:size-3.5",
        normal: "h-10 px-5 text-[12.5px] [&_svg]:size-4",
        grand: "h-[46px] px-7 text-[13.5px] [&_svg]:size-[18px]",
        "icone-petit": "size-8 p-0 [&_svg]:size-3.5",
        icone: "size-10 p-0 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "verre", taille: "normal" },
  },
);

export interface ProprietesBouton extends React.ComponentProps<"button">, VariantProps<typeof variantesBouton> {
  asChild?: boolean;
}

export function Bouton({ className, variant, taille, asChild, type, ...props }: ProprietesBouton) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(variantesBouton({ variant, taille }), className)} type={asChild ? undefined : (type ?? "button")} {...props} />;
}
