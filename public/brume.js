// Thème « Brume » : active le style et gère le décor de fond (aucune logique du jeu ici).
(function () {
  "use strict";
  var FONDS = [
    { id: "fenetre-fleurs", nom: "Fenêtre en fleurs" },
    { id: "soir-etang", nom: "Étang au coucher du soleil" },
    { id: "nuages-roses", nom: "Nuages roses" },
    { id: "prairie-ete", nom: "Prairie d'été" },
    { id: "jardin-sauvage", nom: "Jardin sauvage" },
    { id: "vallee-montagnes", nom: "Vallée et montagnes" },
  ];
  var IDS = FONDS.map(function (f) { return f.id; });
  var html = document.documentElement;
  html.classList.add("brume");
  var choix = "soir-etang";
  try { var c = localStorage.getItem("brume-fond"); if (IDS.indexOf(c) >= 0) choix = c; } catch (e) {}
  function appliquer(id) {
    html.style.setProperty("--brume-fond", 'url("fonds/' + id + '.jpg")');
    var bs = document.querySelectorAll(".brume-decor button");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", String(bs[i].dataset.fond === id));
    try { localStorage.setItem("brume-fond", id); } catch (e) {}
  }
  appliquer(choix);
  document.addEventListener("DOMContentLoaded", function () {
    if (document.body.classList.contains("site")) html.classList.add("site-page");
    var barre = document.createElement("div");
    barre.className = "brume-decor";
    barre.setAttribute("role", "group");
    barre.setAttribute("aria-label", "Décor de fond");
    FONDS.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button"; b.dataset.fond = f.id; b.title = f.nom; b.setAttribute("aria-label", f.nom);
      b.style.backgroundImage = 'url("fonds/' + f.id + '.jpg")';
      b.addEventListener("click", function () { appliquer(f.id); });
      barre.appendChild(b);
    });
    document.body.appendChild(barre);
    appliquer(choix);
  });
})();
