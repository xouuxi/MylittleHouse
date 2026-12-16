// Fond animé + sélecteur de décor. Les images se remplacent en fondu (Motion).
import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "motion/react";
import { DECORS, imageDecor, useDecor } from "@/lib/decor";
import { cn } from "@/lib/utils";

export function FondDecor() {
  const decor = useDecor((s) => s.decor);
  const perso = useDecor((s) => s.perso);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div key={decor} className="absolute -inset-[4%]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
          <div className="decor-image absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${imageDecor(decor, perso)}")` }} />
        </motion.div>
      </AnimatePresence>
      <div className="decor-voile absolute inset-0"
        style={{ background: "radial-gradient(60% 50% at 70% 10%, rgba(255,236,214,.26), transparent 70%), radial-gradient(50% 45% at 15% 90%, rgba(255,190,200,.16), transparent 70%), linear-gradient(180deg, rgba(90,50,62,.2), rgba(90,50,62,.24) 55%, rgba(60,32,44,.36))" }} />
    </div>
  );
}

export function ChoixDecor({ className }: { className?: string }) {
  const { decor, perso, choisir, importer, retirerPerso } = useDecor();
  const champ = useRef<HTMLInputElement>(null);
  const rond = "size-[26px] cursor-pointer rounded-full border-[1.5px] border-white/50 bg-cover bg-center outline-none focus-visible:ring-2 focus-visible:ring-white";
  return (
    <div role="group" aria-label="Décor de fond" className={cn("verre flex items-center gap-1.5 rounded-full p-[5px]", className)}>
      {DECORS.map((d) => (
        <motion.button key={d.id} type="button" title={d.nom} aria-label={d.nom} aria-pressed={decor === d.id}
          onClick={() => choisir(d.id)} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.94 }}
          className={cn(rond, decor === d.id && "border-white ring-2 ring-white/35")}
          style={{ backgroundImage: `url("${imageDecor(d.id)}")` }} />
      ))}
      {perso && (
        <span className="group relative">
          <motion.button type="button" title="Mon image" aria-label="Mon image" aria-pressed={decor === "perso"}
            onClick={() => choisir("perso")} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.94 }}
            className={cn(rond, decor === "perso" && "border-white ring-2 ring-white/35")} style={{ backgroundImage: `url("${perso}")` }} />
          <button type="button" aria-label="Retirer mon image" title="Retirer mon image" onClick={retirerPerso}
            className="absolute -top-1.5 -right-1.5 grid size-4 cursor-pointer place-items-center rounded-full bg-white text-encre opacity-0 shadow-bouton outline-none transition-opacity group-hover:opacity-100 focus-visible:opacity-100">
            <X className="size-2.5" strokeWidth={2.5} />
          </button>
        </span>
      )}
      <motion.button type="button" title="Importer mon image" aria-label="Importer mon image" onClick={() => champ.current?.click()}
        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.94 }}
        className="grid size-[26px] cursor-pointer place-items-center rounded-full border-[1.5px] border-dashed border-white/70 bg-white/10 outline-none focus-visible:ring-2 focus-visible:ring-white">
        <ImagePlus className="size-3.5" strokeWidth={1.8} />
      </motion.button>
      <input ref={champ} type="file" accept="image/*" hidden
        onChange={(e) => {
          const f = e.target.files?.[0]; e.target.value = "";
          if (f) importer(f).then(() => toast("Ton image est en fond ♡")).catch((err: Error) => toast(err.message));
        }} />
    </div>
  );
}
