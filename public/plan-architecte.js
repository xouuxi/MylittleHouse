// La vue 2D habillée comme un plan d'architecte : cotes, flèche du nord, échelle graphique et cartouche.
// Appelé à la fin du dessin du plan (voir outils/plan-architecte.js, qui branche l'appel dans app.js).
(function () {
  const POLICE = '"Helvetica Neue", "Inter Tight", Arial, sans-serif';
  const ENCRE = "#0f0f0f";
  const m = (v) => v.toFixed(2).replace(".", ",");

  function texte(x, t, px, py, { taille = 10, poids = 400, align = "center", angle = 0, fond = true } = {}) {
    x.save();
    x.translate(px, py);
    x.rotate(angle);
    x.font = `${poids} ${taille}px ${POLICE}`;
    x.textAlign = align;
    x.textBaseline = "middle";
    if (fond) {
      const l = x.measureText(t).width + 6, g = align === "center" ? -l / 2 : align === "left" ? -3 : 3 - l;
      x.fillStyle = "#f0f0f0";
      x.fillRect(g, -taille / 2 - 1, l, taille + 2);
    }
    x.fillStyle = ENCRE;
    x.fillText(t, 0, 0);
    x.restore();
  }

  const trait = (x, a, b, c, d, l = 0.8) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.lineWidth = l; x.strokeStyle = ENCRE; x.stroke(); };

  /** Les positions des murs de la maison sur un axe, sans doublons ni cotes illisibles. */
  function reperes(pieces, axe, pas) {
    const v = [...new Set(pieces.flatMap((r) => r.pts.map((q) => Math.round(q[axe] * 100) / 100)))].sort((a, b) => a - b);
    return v.filter((n, i) => !i || n - v[i - 1] >= pas);
  }

  /** Une ligne de cotes : traits d'attache, barres à 45° et mesures en mètres. */
  function chaine(x, valeurs, point, decalage, vertical) {
    if (valeurs.length < 2) return;
    const pts = valeurs.map((v) => point(v));
    const [a, b] = [pts[0], pts[pts.length - 1]];
    if (vertical) trait(x, a[0] - decalage, a[1], b[0] - decalage, b[1]);
    else trait(x, a[0], a[1] - decalage, b[0], b[1] - decalage);
    pts.forEach(([px, py], i) => {
      const cx = vertical ? px - decalage : px, cy = vertical ? py : py - decalage;
      if (vertical) trait(x, px - 6, py, cx - 5, cy, 0.4);
      else trait(x, px, py - 6, cx, cy - 5, 0.4);
      trait(x, cx - 4, cy + 4, cx + 4, cy - 4, 1.4);
      if (!i) return;
      const [qx, qy] = pts[i - 1];
      if (Math.hypot(px - qx, py - qy) < 34) return;
      const t = m(valeurs[i] - valeurs[i - 1]);
      if (vertical) texte(x, t, cx - 8, (py + qy) / 2, { angle: -Math.PI / 2 });
      else texte(x, t, (px + qx) / 2, cy - 8);
    });
  }

  window.planArchi = function (x, { floor, bounds, p, echelle, w, h }) {
    if (!floor || !bounds) return;
    const pieces = floor.rooms.filter((r) => r.pts && r.pts.length > 2);
    if (!pieces.length) return;
    x.save();
    x.setLineDash([]);
    x.globalAlpha = 1;

    // cotes : le détail au plus près, le total au-delà
    const pas = Math.max(0.4, 30 / echelle);
    const X = reperes(pieces, 0, pas), Z = reperes(pieces, 1, pas);
    const haut = (v) => p(v, bounds.z0), gauche = (v) => p(bounds.x0, v);
    chaine(x, X, haut, 30, false);
    chaine(x, [X[0], X[X.length - 1]], haut, 58, false);
    chaine(x, Z, gauche, 30, true);
    chaine(x, [Z[0], Z[Z.length - 1]], gauche, 58, true);

    // flèche du nord
    const nx = w - 46, ny = 110;
    x.beginPath(); x.arc(nx, ny, 18, 0, 7); x.lineWidth = 0.8; x.strokeStyle = ENCRE; x.stroke();
    x.beginPath(); x.moveTo(nx, ny - 26); x.lineTo(nx + 7, ny + 10); x.lineTo(nx, ny + 3); x.closePath(); x.fillStyle = ENCRE; x.fill();
    x.beginPath(); x.moveTo(nx, ny - 26); x.lineTo(nx - 7, ny + 10); x.lineTo(nx, ny + 3); x.closePath(); x.stroke();
    texte(x, "N", nx, ny - 36, { taille: 12, poids: 600 });

    if (w < 600) return void x.restore(); // sur téléphone, ni échelle ni cartouche : la place manque

    // échelle graphique : une longueur ronde d'environ 120 px
    const long = [1, 2, 5, 10, 20].find((v) => v * echelle >= 90) || 20;
    const ex = 18 + (innerWidth > 700 ? document.querySelector(".side")?.offsetWidth || 0 : 0), ey = h - 122;
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i % 2 ? "#f0f0f0" : ENCRE;
      x.fillRect(ex + (i * long * echelle) / 4, ey, (long * echelle) / 4, 5);
    }
    x.lineWidth = 0.8; x.strokeStyle = ENCRE; x.strokeRect(ex, ey, long * echelle, 5);
    texte(x, "0", ex, ey - 9);
    texte(x, long + " m", ex + long * echelle, ey - 9);

    // cartouche
    const nom = (document.querySelector(".top input")?.value || document.querySelector(".top .plan-name")?.textContent || "Plan").slice(0, 28);
    texte(x, nom.toUpperCase(), ex, ey + 20, { taille: 11, poids: 600, align: "left", fond: false });
    texte(x, `PLAN · ${m(X[X.length - 1] - X[0])} × ${m(Z[Z.length - 1] - Z[0])} m · cotes en mètres`, ex, ey + 36, { align: "left", fond: false });
    x.restore();
  };
})();
