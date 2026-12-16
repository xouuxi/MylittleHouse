// Décors peints et animés pour la direction V « Brume » (canvas, aucune image externe).
(function () {
  "use strict";
  const stage = document.getElementById("stage");
  const cv = document.getElementById("scene");
  const ctx = cv.getContext("2d");
  const sceneSel = document.getElementById("sceneSel");
  const fontSel = document.getElementById("fontSel");
  const photoIn = document.getElementById("photoIn");
  let W = 0, H = 0, DPR = 1, kind = "sakura", base = null, parts = [], raf = 0, t0 = 0;

  // Aléatoire stable
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const R = (a, b) => a + rnd() * (b - a);

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    paint();
  }

  function mk() { const c = document.createElement("canvas"); c.width = W * DPR; c.height = H * DPR; const x = c.getContext("2d"); x.scale(DPR, DPR); return [c, x]; }
  function glow(x, cx, cy, r, col, a) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col.replace("A", a)); g.addColorStop(1, col.replace("A", 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }

  /* ---------- 1. Fenêtre en fleurs, heure dorée ---------- */
  function sakura() {
    const [c, x] = mk(); seed = 11;
    let g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#F3C7B8"); g.addColorStop(.45, "#E9A9A6"); g.addColorStop(1, "#B98C93");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // bâtiments flous derrière la vitre
    x.filter = "blur(14px)";
    for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(${R(120, 170) | 0},${R(110, 140) | 0},${R(150, 180) | 0},${R(.25, .45)})`; x.fillRect(R(0, W), R(H * .1, H * .5), R(80, 220), H); }
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,236,210,${R(.2, .6)})`; x.fillRect(R(0, W), R(H * .2, H * .7), R(6, 14), R(8, 18)); }
    x.filter = "none";
    // rayon de soleil
    glow(x, W * .78, H * .05, W * .6, "rgba(255,230,190,A)", .85);
    // cadre de fenêtre
    x.filter = "blur(2px)";
    x.fillStyle = "rgba(92,58,62,.55)";
    [W * .06, W * .52, W * .96].forEach((px) => x.fillRect(px - 10, 0, 20, H));
    x.fillRect(0, H * .08, W, 14);
    x.fillStyle = "rgba(255,225,200,.35)"; [W * .06, W * .52, W * .96].forEach((px) => x.fillRect(px - 10, 0, 3, H));
    x.filter = "none";
    // branches
    const flowers = [];
    function branch(x0, y0, ang, len, w, d) {
      const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
      x.strokeStyle = `rgba(${70 + d * 8},${42 + d * 4},${40 + d * 4},.92)`; x.lineWidth = w; x.lineCap = "round";
      x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2 + R(-20, 20), (y0 + y1) / 2 + R(-20, 20), x1, y1); x.stroke();
      if (d > 0) for (let i = 0; i < 6; i++) flowers.push([x0 + (x1 - x0) * rnd() + R(-30, 30), y0 + (y1 - y0) * rnd() + R(-30, 30), R(7, 15)]);
      if (d < 5) { branch(x1, y1, ang + R(-.6, -.15), len * R(.62, .8), w * .66, d + 1); branch(x1, y1, ang + R(.15, .6), len * R(.55, .75), w * .62, d + 1); }
    }
    branch(W * 1.02, H * .62, Math.PI * 1.1, W * .2, 16, 0);
    branch(W * .98, H * .95, Math.PI * 1.25, W * .17, 13, 1);
    branch(-W * .02, H * .3, -.15, W * .14, 10, 1);
    // feuilles
    for (let i = 0; i < flowers.length / 3; i++) { const f = flowers[i * 3]; x.save(); x.translate(f[0], f[1]); x.rotate(R(0, 6.28)); x.fillStyle = `rgba(${R(90, 120) | 0},${R(130, 160) | 0},${R(80, 100) | 0},.85)`; x.beginPath(); x.ellipse(0, 0, 14, 5, 0, 0, 6.28); x.fill(); x.restore(); }
    // fleurs
    flowers.forEach(([fx, fy, r]) => {
      x.save(); x.translate(fx, fy); x.rotate(R(0, 6.28));
      for (let p = 0; p < 5; p++) {
        x.rotate(Math.PI * 2 / 5);
        const pg = x.createLinearGradient(0, 0, 0, -r * 1.3); pg.addColorStop(0, "#E58FA3"); pg.addColorStop(1, "#FFE3E6");
        x.fillStyle = pg; x.beginPath(); x.ellipse(0, -r * .62, r * .48, r * .66, 0, 0, 6.28); x.fill();
      }
      x.fillStyle = "#C4566F"; x.beginPath(); x.arc(0, 0, r * .18, 0, 6.28); x.fill();
      x.restore();
    });
    // bokeh lumineux
    x.globalCompositeOperation = "screen";
    for (let i = 0; i < 26; i++) glow(x, R(0, W), R(0, H * .7), R(20, 70), "rgba(255,226,214,A)", R(.2, .5));
    x.globalCompositeOperation = "source-over";
    // rebord
    g = x.createLinearGradient(0, H * .86, 0, H); g.addColorStop(0, "rgba(120,80,80,.0)"); g.addColorStop(.3, "rgba(150,104,100,.75)"); g.addColorStop(1, "rgba(100,64,66,.9)");
    x.fillStyle = g; x.fillRect(0, H * .86, W, H * .14);
    parts = Array.from({ length: 40 }, () => ({ x: R(0, W), y: R(-H, H), s: R(4, 9), v: R(.25, .7), w: R(0, 6.28), r: R(0, 6.28) }));
    return c;
  }

  /* ---------- 2. Ville dans la brume, crépuscule ---------- */
  function ville() {
    const [c, x] = mk(); seed = 23;
    let g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#5F6878"); g.addColorStop(.55, "#8C8F98"); g.addColorStop(1, "#4A4650");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const layers = [[.22, "rgba(150,156,168,A)", .5, 1], [.12, "rgba(110,114,128,A)", .75, .9], [0, "rgba(58,56,66,A)", .95, .8]];
    layers.forEach(([top, col, a, sc], li) => {
      let px = -20;
      while (px < W) {
        const bw = R(60, 160) * sc, bh = R(H * .3, H * .85) - top * H;
        const left = px < W * .38 || px > W * .62;
        const h = left ? bh : bh * .55;
        x.fillStyle = col.replace("A", a); x.fillRect(px, H - h, bw, h);
        if (li > 0) for (let wy = H - h + 10; wy < H - 30; wy += 14) for (let wx = px + 6; wx < px + bw - 6; wx += 11) if (rnd() < .22) { x.fillStyle = `rgba(255,${R(200, 230) | 0},${R(150, 190) | 0},${R(.25, .7) * (li === 2 ? 1 : .5)})`; x.fillRect(wx, wy, 5, 7); }
        px += bw + R(0, 14);
      }
      // brume entre les couches
      g = x.createLinearGradient(0, H * .2, 0, H); g.addColorStop(0, "rgba(190,195,205,.55)"); g.addColorStop(1, "rgba(190,195,205,0)");
      if (li < 2) { x.fillStyle = g; x.fillRect(0, 0, W, H); }
    });
    // rue
    g = x.createLinearGradient(0, H * .82, 0, H); g.addColorStop(0, "rgba(40,38,46,.6)"); g.addColorStop(1, "rgba(30,28,34,.95)");
    x.fillStyle = g; x.beginPath(); x.moveTo(W * .44, H * .8); x.lineTo(W * .56, H * .8); x.lineTo(W * 1.1, H); x.lineTo(-W * .1, H); x.fill();
    // réverbères, feux, guirlandes
    x.globalCompositeOperation = "screen";
    for (let i = 0; i < 7; i++) { const sx = W * (.06 + i * .07), sy = H * (.55 + i * .03); glow(x, sx, sy, 60, "rgba(255,180,100,A)", .7); glow(x, W - sx, sy, 60, "rgba(255,180,100,A)", .7); }
    glow(x, W * .58, H * .38, 34, "rgba(255,70,50,A)", .9); glow(x, W * .58, H * .38, 120, "rgba(255,90,60,A)", .25);
    glow(x, W * .82, H * .5, 26, "rgba(255,60,50,A)", .8);
    for (let i = 0; i < 160; i++) { const tx = rnd() < .5 ? R(0, W * .3) : R(W * .7, W); glow(x, tx, R(H * .55, H * .8), R(3, 7), "rgba(255,226,170,A)", R(.5, .9)); }
    for (let i = 0; i < 14; i++) glow(x, R(W * .4, W * .6), R(H * .82, H * .9), R(6, 12), i % 2 ? "rgba(255,80,70,A)" : "rgba(255,240,210,A)", .8);
    x.globalCompositeOperation = "source-over";
    // brouillard haut
    g = x.createLinearGradient(0, 0, 0, H * .6); g.addColorStop(0, "rgba(170,175,186,.85)"); g.addColorStop(1, "rgba(170,175,186,0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H * .6);
    parts = Array.from({ length: 8 }, () => ({ x: R(-W, W), y: R(H * .1, H * .7), s: R(W * .3, W * .6), v: R(.05, .15) }));
    return c;
  }

  /* ---------- 3. Pluie sur la vitre, heure bleue ---------- */
  function pluie() {
    const [c, x] = mk(); seed = 41;
    let g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#3C4C6B"); g.addColorStop(.6, "#6E6F8F"); g.addColorStop(1, "#8E7486");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "screen";
    const cols = ["rgba(255,196,140,A)", "rgba(255,150,170,A)", "rgba(170,200,255,A)", "rgba(255,230,190,A)"];
    for (let i = 0; i < 70; i++) glow(x, R(0, W), R(H * .3, H), R(20, 90), cols[i % 4], R(.25, .6));
    x.globalCompositeOperation = "source-over";
    // buée
    x.fillStyle = "rgba(220,225,240,.12)"; x.fillRect(0, 0, W, H);
    // gouttes fixes
    for (let i = 0; i < 260; i++) {
      const dx = R(0, W), dy = R(0, H), r = R(1, 4);
      x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.arc(dx, dy, r, 0, 6.28); x.fill();
      x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(dx - r * .3, dy - r * .3, r * .35, 0, 6.28); x.fill();
    }
    parts = Array.from({ length: 26 }, () => ({ x: R(0, W), y: R(-H, H), s: R(2.5, 5), v: R(.6, 2.2), tr: [] }));
    return c;
  }

  let photo = null;
  function fromPhoto() {
    const [c, x] = mk();
    if (!photo) { x.fillStyle = "#9a8f98"; x.fillRect(0, 0, W, H); return c; }
    const s = Math.max(W / photo.width, H / photo.height);
    x.drawImage(photo, (W - photo.width * s) / 2, (H - photo.height * s) / 2, photo.width * s, photo.height * s);
    parts = [];
    return c;
  }

  function paint() {
    if (!W) return;
    base = { sakura, ville, pluie, photo: fromPhoto }[kind]();
    t0 = performance.now();
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (stage.dataset.da !== "brume" || !base) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const dt = (t - t0) / 16;
    if (kind === "sakura") {
      parts.forEach((p) => {
        p.y += p.v; p.x += Math.sin((t / 1400) + p.w) * .5 - .25; p.r += .01;
        if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = "rgba(255,205,214,.85)";
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .55, 0, 0, 6.28); ctx.fill(); ctx.restore();
      });
    } else if (kind === "ville") {
      parts.forEach((p) => {
        p.x += p.v; if (p.x > W + p.s) p.x = -p.s * 2;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); g.addColorStop(0, "rgba(200,204,214,.28)"); g.addColorStop(1, "rgba(200,204,214,0)");
        ctx.fillStyle = g; ctx.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
      });
    } else if (kind === "pluie") {
      parts.forEach((p) => {
        p.y += p.v * (0.6 + Math.random() * .8); p.x += (Math.random() - .5) * .4;
        p.tr.push([p.x, p.y]); if (p.tr.length > 40) p.tr.shift();
        if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; p.tr = []; }
        ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = p.s * .7; ctx.lineCap = "round";
        ctx.beginPath(); p.tr.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.28); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(p.x - p.s * .3, p.y - p.s * .35, p.s * .3, 0, 6.28); ctx.fill();
      });
    }
    void dt;
  }

  sceneSel.addEventListener("change", () => {
    if (sceneSel.value === "photo") { photoIn.click(); return; }
    kind = sceneSel.value; paint();
  });
  photoIn.addEventListener("change", () => {
    const f = photoIn.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => { photo = img; kind = "photo"; paint(); };
    img.src = URL.createObjectURL(f);
  });
  fontSel.addEventListener("change", () => (stage.dataset.font = fontSel.value));
  stage.dataset.font = fontSel.value;

  window.addEventListener("resize", resize);
  resize();
  raf = requestAnimationFrame(frame);
})();
