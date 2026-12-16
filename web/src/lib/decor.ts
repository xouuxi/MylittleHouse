// Décor de fond (Zustand). Même clé que brume.js : le choix suit le joueur dans le jeu.
import { create } from "zustand";

export const DECORS = [
  { id: "soir-etang", nom: "Étang au coucher du soleil" },
  { id: "fenetre-fleurs", nom: "Fenêtre en fleurs" },
  { id: "nuages-roses", nom: "Nuages roses" },
  { id: "prairie-ete", nom: "Prairie d'été" },
  { id: "jardin-sauvage", nom: "Jardin sauvage" },
  { id: "vallee-montagnes", nom: "Vallée et montagnes" },
] as const;
export type IdDecor = (typeof DECORS)[number]["id"] | "perso";

const CLE = "brume-fond";
const CLE_PERSO = "brume-fond-perso"; // l'image importée, réduite, gardée sur cet appareil
const valide = (v: unknown): v is IdDecor => v === "perso" || DECORS.some((d) => d.id === v);

function lirePerso(): string | null {
  try { return localStorage.getItem(CLE_PERSO); } catch { return null; }
}

function lire(): IdDecor {
  try {
    // Une seule fois : l'étang au coucher du soleil devient le décor de tout le monde.
    if (!localStorage.getItem("brume-fond.v5")) {
      localStorage.setItem("brume-fond.v5", "1");
      localStorage.setItem(CLE, "soir-etang");
    }
    const v = localStorage.getItem(CLE);
    if (valide(v) && (v !== "perso" || lirePerso())) return v;
  } catch { /* stockage indisponible */ }
  return "soir-etang";
}

/** Réduit l'image (1920 px max) et la garde en JPEG pour tenir dans le stockage du navigateur. */
function reduire(fichier: File): Promise<string> {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1920 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); ko(new Error("Cette image ne peut pas être lue.")); };
    img.src = url;
  });
}

export const useDecor = create<{
  decor: IdDecor; perso: string | null;
  choisir: (d: IdDecor) => void; importer: (f: File) => Promise<void>; retirerPerso: () => void;
}>((set, get) => ({
  decor: lire(),
  perso: lirePerso(),
  choisir: (decor) => {
    try { localStorage.setItem(CLE, decor); } catch { /* stockage indisponible */ }
    set({ decor });
  },
  importer: async (fichier) => {
    if (!fichier.type.startsWith("image/")) throw new Error("Choisis un fichier image (JPG, PNG, WebP…).");
    const url = await reduire(fichier);
    try { localStorage.setItem(CLE_PERSO, url); localStorage.setItem(CLE, "perso"); }
    catch { throw new Error("Image trop lourde pour être gardée sur cet appareil."); }
    set({ perso: url, decor: "perso" });
  },
  retirerPerso: () => {
    try { localStorage.removeItem(CLE_PERSO); localStorage.setItem(CLE, "soir-etang"); } catch { /* stockage indisponible */ }
    if (get().decor === "perso") set({ decor: "soir-etang" });
    set({ perso: null });
  },
}));

export const imageDecor = (id: IdDecor, perso?: string | null) => (id === "perso" ? perso || "" : `/fonds/${id}.jpg`);
