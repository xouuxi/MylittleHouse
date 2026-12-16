// Carnet d'idées : petites notes manuscrites, gardées sur cet appareil (localStorage), une liste par joueur.
import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Note { id: string; texte: string }
const MAX = 12;
const penche = ["-rotate-[1.2deg]", "rotate-[0.8deg]", "-rotate-[0.4deg]", "rotate-[1.4deg]"];

function lire(cle: string): Note[] {
  try {
    const l = JSON.parse(localStorage.getItem(cle) || "null");
    return Array.isArray(l) ? l.filter((n) => n && typeof n.texte === "string").slice(0, MAX) : [];
  } catch { return []; }
}

export function Carnet({ joueur }: { joueur: string }) {
  const cle = "carnet." + joueur;
  const [notes, setNotes] = useState<Note[]>(() => lire(cle));
  const [saisie, setSaisie] = useState("");
  useEffect(() => { try { localStorage.setItem(cle, JSON.stringify(notes)); } catch { /* stockage plein ou indisponible */ } }, [cle, notes]);

  const ajouter = (e: FormEvent) => {
    e.preventDefault();
    const texte = saisie.trim().slice(0, 80);
    if (!texte) return;
    setNotes((l) => [{ id: Date.now().toString(36), texte }, ...l].slice(0, MAX));
    setSaisie("");
  };

  return (
    <div>
      <form onSubmit={ajouter} className="relative">
        <input value={saisie} onChange={(e) => setSaisie(e.target.value)} maxLength={80} aria-label="Nouvelle idée déco"
          placeholder="une idée déco, une envie…"
          className="champ-verre manuscrit h-11 w-full rounded-full pr-12 pl-[18px] text-[19px] text-white outline-none placeholder:text-white/60" />
        <button type="submit" aria-label="Ajouter la note" disabled={!saisie.trim()}
          className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/92 text-encre shadow-bouton transition-opacity outline-none focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,.45)] disabled:cursor-default disabled:opacity-40">
          <Plus className="size-4" />
        </button>
      </form>

      {notes.length ? (
        <ul className="mt-3 grid list-none gap-2 p-0">
          <AnimatePresence initial={false}>
            {notes.map((n, i) => (
              <motion.li key={n.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={cn("group relative rounded-[14px] border border-white/30 bg-white/12 py-2 pr-9 pl-3.5", penche[i % penche.length])}>
                <span className="manuscrit block text-[20px] [overflow-wrap:anywhere]">{n.texte}</span>
                <button type="button" aria-label={"Effacer la note « " + n.texte + " »"} onClick={() => setNotes((l) => l.filter((x) => x.id !== n.id))}
                  className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-white/70 opacity-0 transition-opacity outline-none group-hover:opacity-100 hover:bg-white/15 hover:text-white focus-visible:opacity-100 focus-visible:shadow-[0_0_0_3px_rgba(255,255,255,.45)] max-sm:opacity-100">
                  <X className="size-3.5" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <p className="manuscrit mt-3 mb-0 ml-2 text-[19px] text-white/75 -rotate-[1deg]">un plaid, des bougies, une plante qui retombe… ♡</p>
      )}
    </div>
  );
}
