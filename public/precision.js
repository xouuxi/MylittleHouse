// Dessiner précisément : raccourcis clavier, repère des coordonnées, pas de grille et cotes tapées au clavier.
// S'appuie sur window.__esq et window.esqTouche, branchés dans app.js par outils/precision.js.
(function () {
  "use strict";
  const PAS = [0.01, 0.05, 0.1, 0.5];
  try { window.esqPas = Number(localStorage.getItem("esq-pas")) || 0.1; } catch (e) { window.esqPas = 0.1; }
  const fr = (n, d = 2) => n.toFixed(d).replace(".", ",");
  const nombre = (t) => parseFloat(String(t).replace(",", "."));
  const el = (balise, classe, html) => { const n = document.createElement(balise); n.className = classe; if (html) n.innerHTML = html; return n; };

  const repere = el("div", "repere", '<span class="repere-xy"></span><button type="button" class="repere-pas"></button>');
  const cotes = el("form", "cotes",
    '<label>L <input name="l" inputmode="decimal" autocomplete="off" aria-label="Largeur en mètres"></label><span>×</span>' +
    '<label>P <input name="p" inputmode="decimal" autocomplete="off" aria-label="Profondeur en mètres"></label><button>Poser ⏎</button>');
  cotes.hidden = true;

  // pensé pour un clavier suisse : presque tout sans Maj ni AltGr, déplacement en WASD comme dans un jeu vidéo
  const TOUCHES = [
    ["Se déplacer", [["W A S D", "Avancer, gauche, reculer, droite"], ["← ↑ ↓ →", "La même chose"], ["Maj", "Plus vite"], ["Q / E", "Tourner la maquette"], ["PgUp / PgDn", "Incliner la maquette"], [", / .", "Dézoomer / zoomer"], ["F ou 0", "Tout voir"], ["2 / 3", "Plan / maquette"], ["Tab", "Passer du plan à la maquette"], ["Espace + glisser", "Attraper la feuille"]]],
    ["Outils", [["V", "Choisir"], ["P", "Pièce"], ["O", "Porte ou fenêtre"], ["Z", "Zone"], ["M", "Mesurer"], ["Tab", "Type suivant (Pièce, Porte)"], ["0 – 9", "Taper les cotes (Pièce, Zone)"], ["G", "Pas de la grille"], ["Ctrl + glisser", "Sans aimant"], ["Échap", "Arrêter, désélectionner"]]],
    ["Sélection", [["W A S D / flèches", "Déplacer d'un pas"], ["Maj + déplacer", "De cinq pas"], ["Alt + déplacer", "D'un centimètre"], ["R / Maj + R", "Tourner de 90°"], ["Alt + R", "Tourner de 15°"], ["B", "Dupliquer"], ["Entrée", "Poser le même objet"], ["X ou Suppr", "Supprimer"], ["Ctrl + C / V", "Copier / coller"], ["Ctrl + A", "Tout choisir"]]],
    ["Affichage", [["C", "Catalogue"], ["T", "Chercher un objet"], ["Entrée", "Prendre le premier trouvé"], ["U", "Menu d'affichage"], ["I", "Noms"], ["K", "Zones"], ["J", "Hauteur des murs"], ["L", "Ambiance suivante"], ["H", "Masquer l'interface"]]],
    ["Plan", [["N", "Nouveau plan"], ["Ctrl + Z / Y", "Annuler / rétablir"], ["Ctrl + S", "Télécharger"], ["Ctrl + O", "Ouvrir un fichier"], ["Ctrl + E", "Image PNG"], ["F1 ou ?", "Cette liste"]]],
  ];
  const aide = el("div", "aide-touches", '<div class="aide-feuille" role="dialog" aria-label="Raccourcis clavier"><header><h2>Raccourcis</h2><button type="button">Fermer (Échap)</button></header><div class="aide-cols">' +
    TOUCHES.map(([titre, l]) => `<section><h3>${titre}</h3><dl>${l.map(([k, t]) => `<div><dt>${t}</dt><dd><kbd>${k}</kbd></dd></div>`).join("")}</dl></section>`).join("") + "</div></div>");
  aide.hidden = true;
  aide.addEventListener("click", (e) => { if (e.target === aide || e.target.closest("header button")) aide.hidden = true; });
  const boutonAide = el("button", "bouton-touches", "Raccourcis <kbd>?</kbd>");
  boutonAide.type = "button";
  boutonAide.addEventListener("click", () => { aide.hidden = false; });

  function reglerPas(v) {
    window.esqPas = v;
    try { localStorage.setItem("esq-pas", v); } catch (e) { /* stockage indisponible */ }
    repere.querySelector(".repere-pas").textContent = `Grille ${Math.round(v * 100)} cm · G`;
  }
  const pasSuivant = () => reglerPas(PAS[(PAS.indexOf(window.esqPas) + 1) % PAS.length]);
  repere.querySelector(".repere-pas").addEventListener("click", pasSuivant);

  const trace = () => { const t = window.__esq?.U.ui.tool; return t === "room" || t === "zone"; };

  // le dernier point cliqué sur la feuille sert de coin haut gauche aux cotes tapées
  let origine = null;
  addEventListener("pointerdown", (e) => {
    const api = window.__esq;
    if (!api || e.target.tagName !== "CANVAS" || !trace()) return;
    setTimeout(() => { if (api.ctl.drag?.a) origine = api.ctl.drag.a.slice(); }, 0);
  }, true);

  cotes.addEventListener("submit", (e) => {
    e.preventDefault();
    const api = window.__esq, l = nombre(cotes.l.value), p = nombre(cotes.p.value);
    if (!(l >= 0.9 && p >= 0.9)) { (l >= 0.9 ? cotes.p : cotes.l).focus(); return; }
    const salles = api.Fe().rooms;
    const a = origine || (salles.length ? [Math.max(...salles.flatMap((r) => r.pts.map((q) => q[0]))), Math.min(...salles.flatMap((r) => r.pts.map((q) => q[1])))] : [0, 0]);
    const trait = { a, b: [a[0] + l, a[1] + p] };
    if (api.U.ui.tool === "zone") api.ctl.finishZone(trait); else api.ctl.finishRoom(trait);
    api.ctl.stage.redraw();
    origine = [a[0] + l, a[1]];
    cotes.reset();
    document.activeElement.blur();
  });
  cotes.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { cotes.reset(); document.activeElement.blur(); }
    if (e.key === "Enter" && e.target === cotes.l && !cotes.p.value) { e.preventDefault(); cotes.p.focus(); }
  });

  const cliquer = (s) => document.querySelector(s)?.click();
  const cliquerTexte = (t) => [...document.querySelectorAll("button")].find((b) => b.textContent.startsWith(t))?.click();
  const chercher = () => { window.__esq.w0({ panel: true }); setTimeout(() => document.querySelector(".side input[type=search]")?.focus(), 60); };
  const suivant = (liste, v, recul) => liste[(liste.indexOf(v) + (recul ? liste.length - 1 : 1)) % liste.length];

  // touches de déplacement, reconnues à leur place sur le clavier (identique en suisse, français ou anglais)
  const FLECHES = { KeyW: "ArrowUp", KeyA: "ArrowLeft", KeyS: "ArrowDown", KeyD: "ArrowRight", ArrowUp: "ArrowUp", ArrowLeft: "ArrowLeft", ArrowDown: "ArrowDown", ArrowRight: "ArrowRight" };
  const MOUVEMENTS = [...Object.keys(FLECHES), "KeyQ", "KeyE", "PageUp", "PageDown", "Comma", "Period"];
  const tenues = new Set();
  let vite = false;

  /** Un pas de caméra ; « force » vaut 1 à chaque image tant que la touche reste enfoncée. */
  function bouger(code, force) {
    const stage = window.__esq.ctl.stage, vue = window.__esq.ctl.view, pas = 12 * force * (vite ? 3 : 1);
    const dir = FLECHES[code];
    if (dir) vue.panScreen(dir === "ArrowLeft" ? pas : dir === "ArrowRight" ? -pas : 0, dir === "ArrowUp" ? pas : dir === "ArrowDown" ? -pas : 0);
    else if (code === "Comma" || code === "Period") vue.zoomAt(1 + (code === "Comma" ? 0.02 : -0.02) * force);
    else if (stage.is3d) vue.orbit(code === "KeyQ" ? 0.03 * force : code === "KeyE" ? -0.03 * force : 0, code === "PageUp" ? -0.02 * force : code === "PageDown" ? 0.02 * force : 0);
    stage.redraw();
  }
  addEventListener("keyup", (e) => { tenues.delete(e.code); vite = e.shiftKey; });
  addEventListener("blur", () => tenues.clear());

  // renvoie vrai quand la touche est traitée ici ; sinon l'éditeur fait comme avant
  window.esqTouche = function (e) {
    const api = window.__esq, ui = api.U.ui, k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
    const choisis = ui.mode === "layout" && !ui.readOnly ? ui.sel.items : [];
    const oui = () => { e.preventDefault(); return true; };
    if (!aide.hidden) { if (e.key === "Escape" || e.key === "?" || e.key === "F1") aide.hidden = true; return oui(); }
    if (e.key === "?" || e.key === "F1") { aide.hidden = false; return oui(); }
    if (ctrl) {
      const menu = { s: "Télécharger le plan", o: "Ouvrir un fichier", e: "Image de cette vue" }[k];
      if (menu) { cliquerTexte(menu); return oui(); }
      return false;
    }
    vite = e.shiftKey;

    if (MOUVEMENTS.includes(e.code)) {
      const dir = FLECHES[e.code];
      if (dir && choisis.length) {
        // la sélection se déplace ; Alt : d'un centimètre
        if (e.altKey) { const avant = window.esqPas; window.esqPas = 0.01; setTimeout(() => { window.esqPas = avant; }, 0); }
        if (e.code === dir) return false;
        api.ctl.onKey(new KeyboardEvent("keydown", { key: dir, code: dir, shiftKey: e.shiftKey, altKey: e.altKey }));
        return oui();
      }
      if (!e.repeat) bouger(e.code, 3);
      tenues.add(e.code);
      return oui();
    }
    if (e.altKey) return false;

    if (trace() && /^[0-9]$/.test(e.key)) { e.preventDefault(); cotes.hidden = false; cotes.l.value = e.key; cotes.l.focus(); return true; }
    if (k === "t" || e.key === "/") { chercher(); return oui(); }
    if (e.key === "0" || e.key === "Home") { api.ctl.stage.fit(); return oui(); }
    if (e.key === "Tab") {
      if (ui.tool === "room" || ui.tool === "opening") {
        const porte = ui.tool === "opening", cle = porte ? "openingType" : "roomType";
        const liste = porte ? Object.keys(api.ouvertures()) : Object.entries(api.pieces()).filter(([c, v]) => v.home || c === "terrace").map(([c]) => c);
        api.w0({ [cle]: suivant(liste, ui[cle], e.shiftKey) });
      } else api.w0({ view: ui.view === "3d" ? "2d" : "3d" });
      return oui();
    }
    if (e.key === "Enter") {
      if (e.target?.closest?.("button, a, summary") || choisis.length !== 1) return false;
      const objet = api.objets().find((o) => o.id === choisis[0]);
      if (objet) api.ctl.startPlacing(objet.type, { r: objet.r, c: objet.c });
      return oui();
    }
    const simple = {
      c: () => api.w0({ panel: !ui.panel }),
      g: pasSuivant,
      n: () => api.w0({ modal: { kind: "welcome" } }),
      l: () => api.w0({ light: suivant(["day", "golden", "cosy", "noel", "night"], ui.light, e.shiftKey) }),
      j: () => api.w0({ wallMode: suivant(["auto", "up", "cut"], ui.wallMode, e.shiftKey) }),
      i: () => api.w0({ showNames: !ui.showNames }),
      k: () => api.w0({ showZones: !ui.showZones }),
      u: () => cliquer("#view-menu > summary"),
      x: () => api.ctl.deleteSel(),
      b: () => api.ctl.duplicateSel(),
      p: () => outil("room"),
      o: () => outil("opening"),
      z: () => outil("zone"),
    }[k];
    if (!simple || (ui.readOnly && "xbpoz".includes(k))) return false;
    simple();
    return oui();
    function outil(t) { api.ctl.stopTool(); api.w0({ tool: t, measure: null }); }
  };

  // Entrée dans la recherche : on prend le premier objet trouvé
  addEventListener("keydown", (e) => {
    if (!e.target.matches?.(".side input[type=search]")) return;
    if (e.key === "Enter") { const carte = document.querySelector(".side .card"); if (carte) { e.target.blur(); carte.click(); } }
    else if (e.key === "Escape") e.target.blur();
  });

  // tous les blocs du bas sur une seule ligne, sans jamais se toucher
  function aligner() {
    const vue = document.querySelector(".hud-view"), nav = document.querySelector(".hud-nav");
    if (!vue || !nav || innerWidth <= 700) return;
    const droite = innerWidth - nav.getBoundingClientRect().left + 8;
    boutonAide.style.right = droite + "px";
    const debut = vue.getBoundingClientRect().right + 8, fin = innerWidth - droite - boutonAide.offsetWidth - 8;
    repere.classList.remove("serre", "cache");
    if (repere.offsetWidth > fin - debut) repere.classList.add("serre");
    if (repere.offsetWidth > fin - debut) repere.classList.add("cache");
    const l = repere.offsetWidth;
    repere.style.left = Math.max(debut, Math.min(fin - l, (innerWidth - l) / 2)) + "px";
  }

  // repère : position du curseur, et dimensions pendant qu'on trace
  function suivre() {
    const api = window.__esq;
    if (api) {
      for (const code of tenues) bouger(code, 1);
      aligner();
      const c = api.ctl, d = c.drag, m = api.U.ui.measure;
      let texte = c.cursor ? `X ${fr(c.cursor[0])}   Y ${fr(c.cursor[1])} m` : "X —   Y —";
      if (d && (d.kind === "room" || d.kind === "zone")) {
        const l = Math.abs(d.b[0] - d.a[0]), p = Math.abs(d.b[1] - d.a[1]);
        texte = `${fr(l)} × ${fr(p)} m   ${fr(l * p, 1)} m²`;
      } else if (api.U.ui.tool === "measure" && m?.a && !m.b && c.cursor) texte = `${fr(Math.hypot(c.cursor[0] - m.a[0], c.cursor[1] - m.a[1]))} m`;
      const zone = repere.firstChild;
      if (zone.textContent !== texte) zone.textContent = texte;
      const voir = trace() && !api.U.ui.modal;
      if (cotes.hidden === voir) cotes.hidden = !voir;
    }
    requestAnimationFrame(suivre);
  }

  window.esqAide = () => { aide.hidden = false; };

  function monter() {
    document.body.append(repere, cotes, aide, boutonAide);
    reglerPas(window.esqPas);
    suivre();
  }
  if (document.body) monter(); else addEventListener("DOMContentLoaded", monter);
})();
