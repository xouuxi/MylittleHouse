// Palette du thème « jeu » : jeu (éditeur), bois (maison chaude) ou foret (jardin). Gardée sur cet appareil.
export const STYLES = [
  { id: "jeu", nom: "Éditeur · blanc et encre", couleur: "#2c2630" },
  { id: "bois", nom: "Bois · crème et terracotta", couleur: "#b4653f" },
  { id: "foret", nom: "Jardin · sauge et crème", couleur: "#4f7a55" },
] as const;
export type IdStyle = (typeof STYLES)[number]["id"];

export function styleChoisi(): IdStyle {
  try { const v = localStorage.getItem("style-maison"); if (STYLES.some((s) => s.id === v)) return v as IdStyle; } catch { /* stockage indisponible */ }
  return "jeu";
}
export function choisirStyle(id: IdStyle) {
  try { localStorage.setItem("style-maison", id); } catch { /* stockage indisponible */ }
  document.documentElement.dataset.style = id;
}
