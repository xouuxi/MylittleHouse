// Onglets façon shadcn/ui : Radix Tabs + pastille blanche qui glisse (Motion layoutId). Même allure que les segments.
import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

export function TabsList({ className, ...p }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List className={cn("verre inline-flex max-w-full gap-0.5 rounded-full p-[3px]", className)} {...p} />;
}

export function TabsTrigger({ value, actif, groupe, className, children, ...p }:
  React.ComponentProps<typeof TabsPrimitive.Trigger> & { actif: boolean; groupe: string }) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      className={cn(
        "relative inline-flex h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-medium tracking-[0.04em] text-white/85 outline-none transition-colors",
        "hover:text-white focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,.45)] data-[state=active]:text-encre data-[state=active]:sans-ombre-texte [&_svg]:size-3.5",
        className,
      )}
      {...p}
    >
      {actif && (
        <motion.span layoutId={"pastille-" + groupe} className="absolute inset-0 rounded-full bg-white/92 shadow-bouton"
          transition={{ type: "spring", stiffness: 420, damping: 36 }} />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </TabsPrimitive.Trigger>
  );
}
