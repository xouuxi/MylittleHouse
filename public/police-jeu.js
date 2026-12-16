// L'éditeur suit la version de polices choisie sur l'accueil (voir web/src/lib/polices.ts).
(function () {
  "use strict";
  var ROND = '"GT Walsheim", "GT Walsheim Pro", "Outfit", sans-serif';
  var MACHINE = '"Source Code Pro", ui-monospace, monospace';
  var NET = '"Helvetica Neue", "Inter Tight", Arial, sans-serif';
  var V = { a: [ROND, 400], b: [MACHINE, 300], c: [NET, 300], d: [NET, 400] };
  function appliquer() {
    var id;
    try { id = localStorage.getItem("police-accueil"); } catch (e) { /* stockage indisponible */ }
    var v = V[id] || V.a, s = document.documentElement.style;
    s.setProperty("--police", v[0]);
    s.setProperty("--graisse", v[1]);
  }
  appliquer();
  window.addEventListener("pageshow", appliquer);
  window.addEventListener("storage", appliquer);
})();
