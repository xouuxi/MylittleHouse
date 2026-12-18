// Défilement à la molette : le même effort et la même glisse sur toute la page (tunnel, calques, chapitres).
// Chaque cran de molette (ou geste de pavé tactile) avance d'une distance fixe, rattrapée en douceur.
// Le tactile, le clavier, la barre de défilement et les zones qui défilent seules (champs, listes) restent natifs.

const CRAN = 110; // pixels par cran de molette, partout
const GLISSE = 0.16; // part de la distance restante rattrapée à chaque image

export function defilementRegulier() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let cible = scrollY, enCours = false;

  const limite = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const pas = () => {
    const reste = cible - scrollY;
    if (Math.abs(reste) < 0.5) { scrollTo({ top: cible, behavior: "instant" }); enCours = false; return; }
    scrollTo({ top: scrollY + reste * GLISSE, behavior: "instant" });
    requestAnimationFrame(pas);
  };
  const interieur = (e: Element | null) => {
    for (let n = e; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight) return true;
    }
    return false;
  };
  const molette = (e: WheelEvent) => {
    if (e.ctrlKey || e.deltaY === 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY) || interieur(e.target as Element)) return;
    e.preventDefault();
    // lignes et pages (certaines souris) ramenées en pixels ; un geste très fort reste borné à un cran et demi
    const brut = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    const pasMolette = Math.sign(brut) * Math.min(Math.abs(brut), CRAN * 1.5) * (Math.abs(brut) >= 40 ? CRAN / 100 : 1);
    if (!enCours) cible = scrollY; // reprend d'où la page est vraiment (ancre, clavier, barre)
    cible = Math.min(limite(), Math.max(0, cible + pasMolette));
    if (!enCours) { enCours = true; requestAnimationFrame(pas); }
  };
  addEventListener("wheel", molette, { passive: false });
  return () => removeEventListener("wheel", molette);
}
