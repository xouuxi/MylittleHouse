// Page de modération (admin.html). La clé reste seulement dans cet onglet.
(() => {
  const $ = (id) => document.getElementById(id);
  let cle = sessionStorage.getItem("admin.cle") || "";
  const msg = (t) => ($("msg").textContent = t || "");

  const appel = async (body) => {
    const r = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-key": cle },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erreur || "HTTP " + r.status);
    return j;
  };

  const el = (tag, props = {}, enfants = []) => {
    const e = Object.assign(document.createElement(tag), props);
    for (const c of [].concat(enfants)) e.append(c);
    return e;
  };

  async function charger() {
    msg("Chargement…");
    try {
      const [s, g] = await Promise.all([appel({ op: "stats" }), appel({ op: "galerie" })]);
      sessionStorage.setItem("admin.cle", cle);
      $("connexion").hidden = true;
      $("stats").textContent = `Base : ${s.base} · ${s.joueurs} joueurs avec pseudo · ${s.galerie} apparts publiés · ${s.cles} clés stockées`;
      const pseudos = Object.fromEntries(g.profils.map((p) => [p.id, p.pseudo]));
      $("liste").replaceChildren(
        ...g.galerie
          .sort((a, b) => (b.at || 0) - (a.at || 0))
          .map((a) =>
            el("div", { className: "carte" }, [
              a.photo ? el("img", { src: a.photo, alt: "", loading: "lazy" }) : el("div"),
              el("b", { textContent: a.titre || "(sans titre)" }),
              el("div", { textContent: "par " + (a.pseudo || pseudos[a.id] || "?") + (a.concours ? " · concours " + a.concours : "") }),
              el("small", { textContent: a.id + " · " + new Date(a.at || 0).toLocaleString("fr-CH") }),
              el("div", { className: "actions" }, [
                el("button", { className: "gris", textContent: "Retirer", onclick: () => agir("retirer", a.id, "Retirer cet appart de la galerie ?") }),
                el("button", { className: "rouge", textContent: "Bloquer le joueur", onclick: () => agir("bannir", a.id, "Bloquer ce joueur ? Son appart et son pseudo seront retirés et il ne pourra plus rien publier.") }),
              ]),
            ])
          )
      );
      $("bannis").replaceChildren(
        ...(g.bannis.length ? g.bannis : []).map((id) =>
          el("li", {}, [id + " ", el("button", { className: "gris", textContent: "Débloquer", onclick: () => agir("debloquer", id, "Débloquer ce joueur ?") })])
        )
      );
      if (!g.bannis.length) $("bannis").append(el("li", { textContent: "Aucun." }));
      msg("");
    } catch (e) {
      msg("Erreur : " + e.message);
      $("connexion").hidden = false;
    }
  }

  async function agir(op, id, question) {
    if (!confirm(question)) return;
    try {
      if (op === "retirer") await appel({ op: "retirer", id });
      if (op === "bannir") await appel({ op: "bannir", id, oui: true });
      if (op === "debloquer") await appel({ op: "bannir", id, oui: false });
      await charger();
      msg("C'est fait.");
    } catch (e) {
      msg("Erreur : " + e.message);
    }
  }

  $("connexion").addEventListener("submit", (e) => {
    e.preventDefault();
    cle = $("cle").value;
    charger();
  });
  if (cle) charger();
})();
