export const NIVEAUX: [number, string][] = [
  [0, "Stagiaire d'agence"], [100, "Dessinateur·rice"], [250, "Projeteur·se"], [450, "Architecte d'intérieur"], [700, "Chef·fe de projet"],
  [1000, "Architecte DPLG"], [1400, "Maître·sse d'œuvre"], [1900, "Urbaniste"], [2500, "Grand Prix matcha 🍵"], [3200, "Bâtisseur·se de légende"],
];

export function niveau(xp = 0) {
  let i = 0;
  for (let k = 0; k < NIVEAUX.length; k++) if (xp >= NIVEAUX[k][0]) i = k;
  const suivant = NIVEAUX[i + 1];
  return {
    n: i + 1,
    titre: NIVEAUX[i][1],
    pct: suivant ? Math.round(((xp - NIVEAUX[i][0]) / (suivant[0] - NIVEAUX[i][0])) * 100) : 100,
    prochain: suivant ? suivant[0] : null,
    xp,
  };
}
