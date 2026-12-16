import * as ProgressPrimitive from "@radix-ui/react-progress";
import { motion } from "motion/react";

export function Progression({ valeur, label }: { valeur: number; label: string }) {
  return (
    <ProgressPrimitive.Root value={valeur} aria-label={label} className="relative h-1 w-full overflow-hidden rounded-full bg-white/25">
      <ProgressPrimitive.Indicator asChild>
        <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: valeur + "%" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </ProgressPrimitive.Indicator>
    </ProgressPrimitive.Root>
  );
}
