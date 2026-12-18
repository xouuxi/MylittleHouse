// Plein écran : il ne reste que le plan et ses outils. Bouton en haut à droite, ou touche H ; Échap pour sortir.
(function () {
  const racine = document.documentElement;
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "plein-ecran";

  function regler(oui) {
    racine.classList.toggle("plein", oui);
    bouton.textContent = oui ? "Quitter le plein écran" : "Plein écran";
    bouton.setAttribute("aria-pressed", String(oui));
    bouton.title = oui ? "Revenir (H ou Échap)" : "Masquer l'interface (H)";
    if (oui && !document.fullscreenElement) racine.requestFullscreen?.().catch(() => {});
    if (!oui && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    dispatchEvent(new Event("resize"));
  }
  const basculer = () => regler(!racine.classList.contains("plein"));

  bouton.addEventListener("click", basculer);
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && racine.classList.contains("plein")) regler(false); });
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.key === "h" || e.key === "H") basculer();
    else if (e.key === "Escape" && racine.classList.contains("plein") && !document.fullscreenElement) regler(false);
  });
  addEventListener("DOMContentLoaded", () => { document.body.appendChild(bouton); regler(false); });
  if (document.body) { document.body.appendChild(bouton); regler(false); }
})();
