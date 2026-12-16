// Segments (choix unique) : capsule de verre, la pastille blanche glisse vers le choix actif — comme les onglets.
import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const Groupe = React.createContext({ valeur: "", nom: "" });

export function ToggleGroup({ className, value, groupe, children, ...p }:
  Omit<ToggleGroupPrimitive.ToggleGroupSingleProps, "type"> & { value: string; groupe: string }) {
  return (
    <ToggleGroupPrimitive.Root type="single" value={value}
      className={cn("verre inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full p-[3px] [scrollbar-width:none]", className)} {...p}>
      <Groupe.Provider value={{ valeur: value, nom: groupe }}>{children}</Groupe.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

export function ToggleGroupItem({ className, value, children, ...p }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const { valeur, nom } = React.useContext(Groupe);
  const actif = valeur === value;
  return (
    <ToggleGroupPrimitive.Item value={value}
      className={cn(
        "relative inline-flex h-[34px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-4 text-[12.5px] font-medium tracking-[0.04em] text-white/85 outline-none transition-colors",
        "hover:text-white focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,.45)] data-[state=on]:text-encre data-[state=on]:sans-ombre-texte [&_svg]:size-3.5",
        className,
      )}
      {...p}
    >
      {actif && (
        <motion.span layoutId={"segment-" + nom} className="absolute inset-0 rounded-full bg-white/92 shadow-bouton"
          transition={{ type: "spring", stiffness: 420, damping: 36 }} />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </ToggleGroupPrimitive.Item>
  );
}
