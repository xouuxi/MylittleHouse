import type { ComponentProps, ComponentType, ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const douceur = [0.22, 1, 0.36, 1] as const;

export function Panneau({ className, children, ...p }: ComponentProps<typeof motion.section>) {
  return (
    <motion.section className={cn("verre rounded-verre p-6 max-sm:p-4", className)}
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: douceur }} {...p}>
      {children}
    </motion.section>
  );
}

/** Titres Cormorant : page ≈30 px, h2 ≈24 px. */
export const Titre = ({ className, children, as: Comp = "h1" }: { className?: string; children: ReactNode; as?: "h1" | "h2" | "h3" }) => (
  <Comp className={cn("m-0 font-titre font-light italic leading-[1.1]", Comp === "h1" ? "text-[30px]" : "text-2xl font-normal", className)}>{children}</Comp>
);

/** Chiffre clé : grand nombre en Cormorant + étiquette. */
export const Chiffre = ({ valeur, texte, icone: Icone }: { valeur: ReactNode; texte: string; icone?: ComponentType<{ className?: string; strokeWidth?: number }> }) => (
  <div className="min-w-[72px]">
    <b className="block font-titre text-[28px] leading-none font-normal">{valeur}</b>
    <span className="etiquette mt-1.5 inline-flex items-center gap-1 text-white/78">
      {Icone && <Icone className="size-3" strokeWidth={1.8} />} {texte}
    </span>
  </div>
);

/** Cartes fantômes pendant le chargement (plutôt qu'un simple « Chargement… »). */
export function GrilleFantome({ n = 3 }: { n?: number }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5" aria-busy="true" aria-label="Chargement">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="verre overflow-hidden rounded-verre">
          <div className="aspect-[4/3] animate-pulse bg-white/10" />
          <div className="space-y-2.5 p-4"><div className="h-4 w-2/3 animate-pulse rounded-full bg-white/15" /><div className="h-3 w-1/2 animate-pulse rounded-full bg-white/10" /></div>
        </div>
      ))}
    </div>
  );
}

export const Page = ({ children, className }: { children: ReactNode; className?: string }) => (
  <main className={cn("mx-auto w-full max-w-[1280px] px-8 pt-8 pb-16 max-md:px-5 max-sm:px-3.5 max-sm:pt-5", className)}>{children}</main>
);
