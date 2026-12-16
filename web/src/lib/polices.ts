// Versions de polices de l'accueil, au choix dans la barre du haut (gardé sur cet appareil ; ?police=b pour en ouvrir une).
import { create } from "zustand";

// GT Walsheim (celle de la page Fine Acts chez Holographik) est payante : elle sert si elle est installée
// sur l'ordinateur, sinon Outfit, une police libre proche.
const ROND = '"GT Walsheim", "GT Walsheim Pro", "Outfit", sans-serif';
const MACHINE = '"Source Code Pro", ui-monospace, monospace';
const NET = '"Helvetica Neue", "Inter Tight", Arial, sans-serif';
const REVUE = '"Instrument Serif", Georgia, serif';
const LIVRE = '"Newsreader", Georgia, serif';

/** Une police de canvas : graisse (et italique) + famille. */
export type Face = [style: string, famille: string];

export const VERSIONS = [
  { id: "a", nom: "Walsheim", texte: ROND, accent: LIVRE, graisse: 400,
    phrases: { mono: ["400", ROND], sans: ["800", ROND], serif: ["italic 300", LIVRE] } },
  { id: "b", nom: "Atelier", texte: MACHINE, accent: LIVRE, graisse: 300,
    phrases: { mono: ["300", MACHINE], sans: ["400", NET], serif: ["italic 300", LIVRE] } },
  { id: "c", nom: "Revue", texte: NET, accent: REVUE, graisse: 300,
    phrases: { mono: ["400", REVUE], sans: ["800", NET], serif: ["italic 400", REVUE] } },
  { id: "d", nom: "Net", texte: NET, accent: NET, graisse: 400,
    phrases: { mono: ["300", NET], sans: ["800", NET], serif: ["italic 400", NET] } },
] satisfies { id: string; nom: string; texte: string; accent: string; graisse: number; phrases: Record<"mono" | "sans" | "serif", Face> }[];

export type Version = (typeof VERSIONS)[number];

function appliquer(v: Version) {
  const s = document.documentElement.style;
  s.setProperty("--mono", v.texte);
  s.setProperty("--serif", v.accent);
  s.setProperty("--graisse", String(v.graisse));
}

function depart(): Version {
  let id = new URLSearchParams(location.search).get("police");
  try { id ||= localStorage.getItem("police-accueil"); } catch { /* stockage indisponible */ }
  return VERSIONS.find((v) => v.id === id) || VERSIONS[0];
}

export const usePolice = create<{ version: Version; choisir: (v: Version) => void }>((set) => {
  const version = depart();
  appliquer(version);
  return {
    version,
    choisir: (v) => {
      try { localStorage.setItem("police-accueil", v.id); } catch { /* stockage indisponible */ }
      appliquer(v);
      set({ version: v });
    },
  };
});
