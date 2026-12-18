// Les choix des outils (porte, pièce…) : une liste au trait à la place de la liste déroulante du système.
(function () {
  "use strict";
  function synchro(sel, liste) {
    [].forEach.call(liste.children, function (b) { b.classList.toggle("on", b.dataset.valeur === sel.value); });
  }
  function enrichir(sel) {
    sel.dataset.liste = "1";
    var liste = document.createElement("div");
    liste.className = "liste-options";
    [].forEach.call(sel.options, function (o) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = o.textContent; b.dataset.valeur = o.value;
      b.addEventListener("click", function () {
        sel.value = o.value;
        sel.dispatchEvent(new Event("input", { bubbles: true }));
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        synchro(sel, liste);
      });
      liste.appendChild(b);
    });
    sel.after(liste);
    synchro(sel, liste);
  }
  function passer() {
    [].forEach.call(document.querySelectorAll(".liste-options"), function (l) {
      var s = l.previousElementSibling;
      if (!s || s.tagName !== "SELECT") l.remove(); else synchro(s, l);
    });
    [].forEach.call(document.querySelectorAll(".tool-opt select:not([data-liste])"), enrichir);
  }
  new MutationObserver(passer).observe(document.documentElement, { childList: true, subtree: true });
  passer();
})();
