// Planche « Le Trait » : effets de texte et maison qui se construit au défilement.
(function () {
  "use strict";
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);
  const tous = (s) => [...document.querySelectorAll(s)];

  /* ---------- Titre géant : lettre par lettre ---------- */
  tous(".geant .mot").forEach((m) => {
    m.innerHTML = [...m.textContent].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("");
  });
  const ouvrir = () => requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("pret")));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(ouvrir);
  $("#rejouer").addEventListener("click", () => {
    document.body.classList.remove("pret");
    scrollTo(0, 0);
    setTimeout(ouvrir, 1200);
  });

  /* ---------- Brouillage : les lettres se « calculent » avant de se poser ---------- */
  const signes = "_/<>+*01:|";
  function brouille(el) {
    if (calme) return;
    clearInterval(el._t);
    const texte = el.dataset.texte || (el.dataset.texte = el.textContent);
        let pas = 0;
    el._t = setInterval(() => {
      pas += Math.max(0.5, texte.length / 18);
      el.textContent = [...texte].map((c, i) => (i < pas || c === " " ? c : signes[(Math.random() * signes.length) | 0])).join("");
      if (pas >= texte.length) clearInterval(el._t);
    }, 32);
  }
  tous("[data-brouille]").forEach((el) => {
    (el.closest("a,button") || el).addEventListener("pointerenter", () => brouille(el));
  });

  const voir = new IntersectionObserver((entrees) => entrees.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("vu");
    if (e.target.hasAttribute("data-brouille")) brouille(e.target);
    voir.unobserve(e.target);
  }), { threshold: 0.2 });
  // le titre est entièrement découpé : on observe son parent
  const voirTitre = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.querySelector("h2").classList.add("vu"); voirTitre.unobserve(e.target); }
  }));
  tous(".titre").forEach((t) => voirTitre.observe(t));
  tous("[data-brouille]").forEach((el) => voir.observe(el));

  /* ---------- Menu ---------- */
  const btn = $(".menu-btn"), index = $("#index");
  const menu = (v) => {
    btn.setAttribute("aria-expanded", v);
    index.classList.toggle("ouvert", v);
    btn.querySelector("span").textContent = v ? "FERMER" : "MENU";
    delete btn.querySelector("span").dataset.texte;
    if (v) index.querySelectorAll("b").forEach(brouille);
  };
  btn.addEventListener("click", () => menu(btn.getAttribute("aria-expanded") !== "true"));
  index.addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });

  /* ---------- La maison ---------- */
  const cv = $("#plan"), x = cv.getContext("2d");
  const section = $("#maison");
  const L = 9, P = 7, H = 2.6; // largeur, profondeur, hauteur (m)
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const doux = (t) => t * t * (3 - 2 * t);
  const entre = (p, a, b) => doux(clamp((p - a) / (b - a)));

  // [x, y, largeur, profondeur, z, hauteur, couleur finale]
  const meubles = [
    [0.5, 0.4, 2.6, 1.0, 0, 0.45, "#B9775A"], [0.5, 0.15, 2.6, 0.25, 0, 0.9, "#B9775A"], // canapé
    [1.1, 2.0, 1.3, 0.7, 0, 0.35, "#C9A57E"],   // table basse
    [3.7, 0.3, 0.45, 0.45, 0, 1.5, "#8E9B7C"],  // plante
    [6.3, 0.3, 2.2, 2.1, 0, 0.4, "#E4D3C3"], [6.3, 0.15, 2.2, 0.2, 0, 1.0, "#9C8373"], // lit
    [5.6, 0.3, 0.5, 0.5, 0, 0.5, "#C9A57E"],    // chevet
    [0.15, 4.2, 0.7, 2.6, 0, 0.9, "#8E9B7C"],   // cuisine
    [2.2, 4.8, 1.5, 1.0, 0, 0.75, "#C9A57E"], [2.0, 4.0, 0.55, 0.55, 0, 0.5, "#7F6656"], [3.2, 6.0, 0.55, 0.55, 0, 0.5, "#7F6656"], // repas
    [7.3, 4.6, 1.4, 0.8, 0, 0.55, "#D9D6CE"], [5.4, 5.9, 0.9, 0.6, 0, 0.85, "#C9A57E"], // bain
  ];
  // cloisons coupées bas, découpées en tronçons pour être triées avec les meubles
  const cloisons = [];
  function cloison(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5), ep = 0.12;
    for (let i = 0; i < n; i++) {
      const horiz = y0 === y1;
      cloisons.push(horiz ? [x0 + ((x1 - x0) * i) / n, y0, (x1 - x0) / n, ep] : [x0, y0 + ((y1 - y0) * i) / n, ep, (y1 - y0) / n]);
    }
  }
  cloison(4.8, 0, 4.8, 2.4); cloison(4.8, 3.5, 4.8, 7); cloison(4.8, 3.6, 6.4, 3.6); cloison(7.5, 3.6, 9, 3.6);

  let W = 0, Hc = 0, E = 1, ox = 0, oy = 0, angle = 0, inclin = 0;
  function taille() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; Hc = cv.clientHeight;
    cv.width = W * d; cv.height = Hc * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    peindre();
  }
  // vue de dessus (inclin = 0) puis axonométrie (inclin = 1)
  function pt(X, Y, Z) {
    const c = Math.cos(angle), s = Math.sin(angle), a = X - L / 2, b = Y - P / 2;
    const u = a * c - b * s, v = a * s + b * c;
    return [ox + u * E, oy + v * E * (1 - 0.45 * inclin) - (Z || 0) * E * 0.85 * inclin];
  }
  const profond = (X, Y) => (X - L / 2) * Math.sin(angle) + (Y - P / 2) * Math.cos(angle);
  function poly(points, fond, trait, alpha) {
    x.beginPath();
    points.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
    x.closePath();
    x.globalAlpha = alpha === undefined ? 1 : alpha;
    if (fond) { x.fillStyle = fond; x.fill(); }
    if (trait) { x.strokeStyle = trait; x.lineWidth = 1; x.stroke(); }
    x.globalAlpha = 1;
  }
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function teinte(hex, t, ombre) {
    const a = rgb("#FDFCFA"), b = rgb(hex);
    return `rgb(${a.map((v, i) => Math.round((v + (b[i] - v) * t) * ombre)).join(",")})`;
  }
  // "uni" : tronçon de cloison, on ne trace que les arêtes dans le sens du mur
  function boite(X, Y, w, p, z, h, couleur, t, alpha, uni) {
    const c = [[X, Y], [X + w, Y], [X + w, Y + p], [X, Y + p]];
    const faces = c.map((a, i) => {
      const b = c[(i + 1) % 4];
      return { i, a, b, d: profond((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), ombre: i % 2 ? 0.86 : 0.93, q: [pt(a[0], a[1], z), pt(b[0], b[1], z), pt(b[0], b[1], z + h), pt(a[0], a[1], z + h)] };
    }).sort((a, b) => a.d - b.d).slice(2);
    const axe = w > p ? 0 : 1;
    const aretes = (q) => { x.globalAlpha = alpha; ligne(q[0], q[1], 1); ligne(q[3], q[2], 1); x.globalAlpha = 1; };
    faces.forEach((f) => {
      const fond = teinte(couleur, t, f.ombre);
      poly(f.q, fond, uni ? fond : "#0B0B0B", alpha);
      if (uni && f.i % 2 === axe) aretes(f.q);
    });
    const dessus = c.map((a) => pt(a[0], a[1], z + h)), clair = teinte(couleur, t, 1);
    poly(dessus, clair, uni ? clair : "#0B0B0B", alpha);
    if (uni) { const d = dessus; aretes(axe ? [d[1], d[2], d[3], d[0]] : d); }
  }
  function ligne(a, b, t, couleur) {
    if (t <= 0) return;
    x.beginPath(); x.moveTo(a[0], a[1]);
    x.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
    x.strokeStyle = couleur || "#0B0B0B"; x.lineWidth = 1; x.stroke();
  }
  const repere = (p) => { x.fillStyle = "#C4502A"; x.fillRect(p[0] - 2.5, p[1] - 2.5, 5, 5); };

  let prog = 0, souris = 0;
  function peindre() {
    if (!W) return;
    const p = prog;
    const trace = entre(p, 0, 0.22), leve = entre(p, 0.26, 0.5), pose = clamp((p - 0.5) / 0.26), couleur = entre(p, 0.76, 0.97);
    inclin = leve;
    angle = leve * (Math.PI / 4) + souris * 0.08 * leve;
    E = Math.min(W / (L + 4.5), Hc / (P + 3.5));
    ox = W / 2; oy = Hc / 2 + leve * H * E * 0.2;
    x.clearRect(0, 0, W, Hc);

    // grille de dessin
    x.fillStyle = "rgba(11,11,11,.16)";
    for (let i = -2; i <= L + 2; i++) for (let j = -2; j <= P + 2; j++) { const q = pt(i, j, 0); x.fillRect(q[0], q[1], 1, 1); }

    const coins = [[0, 0], [L, 0], [L, P], [0, P]];
    const sol = coins.map((c) => pt(c[0], c[1], 0));
    // sol : le parquet arrive avec la couleur
    poly(sol, teinte("#E3CDB0", couleur, 1), null, clamp(leve + couleur));
    if (couleur > 0) for (let j = 0.4; j < P; j += 0.4) ligne(pt(0, j, 0), pt(L, j, 0), couleur, "rgba(120,86,56,.22)");

    // contour tracé à la mine
    coins.forEach((c, i) => {
      const t = clamp(trace * 4 - i), n = (i + 1) % 4;
      ligne(sol[i], sol[n], t);
      if (t > 0) repere(sol[i]);
    });

    // les deux grands murs du fond, avec leurs fenêtres
    const h = H * leve;
    if (leve > 0) {
      poly([pt(0, 0, 0), pt(L, 0, 0), pt(L, 0, h), pt(0, 0, h)], teinte("#EFE6DB", couleur, 0.99), "#0B0B0B");
      poly([pt(0, 0, 0), pt(0, P, 0), pt(0, P, h), pt(0, 0, h)], teinte("#EFE6DB", couleur, 0.93), "#0B0B0B");
      const vitre = (q) => poly(q, teinte("#BCD0D4", couleur, 1), "#0B0B0B", leve);
      [[1, 2.6], [6.4, 8]].forEach(([a, b]) => { vitre([pt(a, 0, h * 0.4), pt(b, 0, h * 0.4), pt(b, 0, h * 0.82), pt(a, 0, h * 0.82)]); ligne(pt((a + b) / 2, 0, h * 0.4), pt((a + b) / 2, 0, h * 0.82), 1); });
      [[1.2, 2.8], [4.6, 6.2]].forEach(([a, b]) => { vitre([pt(0, a, h * 0.4), pt(0, b, h * 0.4), pt(0, b, h * 0.82), pt(0, a, h * 0.82)]); ligne(pt(0, (a + b) / 2, h * 0.4), pt(0, (a + b) / 2, h * 0.82), 1); });
    }

    // cloisons et meubles, du plus loin au plus proche
    const objets = [];
    const tc = entre(p, 0.14, 0.26);
    cloisons.forEach((c) => {
      if (tc > 0) objets.push({ d: profond(c[0] + c[2] / 2, c[1] + c[3] / 2), f: () => boite(c[0], c[1], c[2], c[3], 0, 0.8 * leve, "#D8CCBF", couleur, tc, true) });
    });
    meubles.forEach((m, i) => {
      const t = doux(clamp(pose * 1.8 - (i / meubles.length) * 0.8));
      if (t > 0) objets.push({ d: profond(m[0] + m[2] / 2, m[1] + m[3] / 2), f: () => boite(m[0], m[1], m[2], m[3], m[4] + (1 - t) * 1.6, m[5], m[6], couleur, t) });
    });
    objets.sort((a, b) => a.d - b.d).forEach((o) => o.f());

    // cotes, visibles sur le plan à plat
    const cote = (1 - leve) * entre(p, 0.08, 0.2);
    if (p < 0.02 || cote > 0) {
      x.globalAlpha = p < 0.02 ? 1 : cote;
      x.font = '300 10px "Source Code Pro", monospace'; x.textAlign = "center"; x.fillStyle = "#6F7068";
      const a = pt(0, -0.7), b = pt(L, -0.7), c = pt(-0.7, 0), d = pt(-0.7, P);
      ligne(a, b, 1, "#6F7068"); ligne(c, d, 1, "#6F7068");
      [a, b].forEach((q) => ligne([q[0], q[1] - 5], [q[0], q[1] + 5], 1, "#6F7068"));
      [c, d].forEach((q) => ligne([q[0] - 5, q[1]], [q[0] + 5, q[1]], 1, "#6F7068"));
      x.fillText("9.00 M", (a[0] + b[0]) / 2, a[1] - 8);
      x.save(); x.translate(c[0] - 8, (c[1] + d[1]) / 2); x.rotate(-Math.PI / 2); x.fillText("7.00 M", 0, 0); x.restore();
      const noms = [["SÉJOUR  24 M²", 2.4, 3.3], ["CHAMBRE  15 M²", 6.9, 1.8], ["BAIN  14 M²", 6.9, 5.3]];
      noms.forEach(([n, X, Y]) => { const q = pt(X, Y); x.fillText(n, q[0], q[1]); });
      x.globalAlpha = 1;
    }
  }

  const textes = ["Le plan à plat : murs, cotes et surfaces.", "La feuille bascule, les murs montent.", "Les meubles se posent un à un.", "La matière arrive : chêne, terre cuite, sauge."];
  const bornes = [0, 0.26, 0.5, 0.76], arrets = [0.22, 0.5, 0.75, 1];
  const boutons = tous(".phases button");
  let phase = -1;
  function defiler() {
    const r = section.getBoundingClientRect();
    prog = clamp((78 - r.top) / (r.height - cv.parentElement.parentElement.offsetHeight));
    const n = bornes.filter((b) => prog >= b).length - 1;
    boutons.forEach((b, i) => {
      b.classList.toggle("actif", i === n);
      b.style.setProperty("--a", clamp((prog - bornes[i]) / ((bornes[i + 1] || 1) - bornes[i])));
    });
    if (n !== phase) { phase = n; const l = $("#legende"); l.textContent = l.dataset.texte = textes[n]; brouille(l); }
    $("#avance").textContent = String(Math.round(prog * 100)).padStart(3, "0") + " %";
    peindre();
  }
  boutons.forEach((b) => b.addEventListener("click", () => {
    const course = section.offsetHeight - cv.parentElement.parentElement.offsetHeight;
    scrollTo({ top: section.offsetTop - 78 + course * arrets[+b.dataset.p], behavior: calme ? "auto" : "smooth" });
  }));
  cv.addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5;
    souris = calme ? 0 : dx;
    $("#coord").textContent = `X ${((e.clientX - r.left) / E).toFixed(2)} · Y ${((e.clientY - r.top) / E).toFixed(2)}`;
    peindre();
  });
  addEventListener("scroll", defiler, { passive: true });
  new ResizeObserver(() => { taille(); defiler(); }).observe(cv);
})();
