// Éléments du style « Le Trait » : barre et index, effets de texte, maison qui se construit.
import { useCallback, useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ajuster, dessiner, preparer } from "@/lib/maison";
import { niveau } from "@/lib/niveau";
import { usePolice, VERSIONS } from "@/lib/polices";
import { useDessin, useMoi } from "@/lib/requetes";
import { deconnecter } from "@/lib/session";
import type { Plan } from "@/lib/types";

const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const SIGNES = "_/<>+*01:|";

/** Texte qui se « calcule » avant de se poser : à l'apparition, au survol et quand il change. */
export function Brouille({ texte }: { texte: string }) {
  const [vu, setVu] = useState(texte);
  const minuteur = useRef<number>(undefined);
  const jouer = useCallback(() => {
    clearInterval(minuteur.current);
    if (calme()) return setVu(texte);
    let pas = 0;
    minuteur.current = window.setInterval(() => {
      pas += Math.max(0.5, texte.length / 18);
      setVu([...texte].map((c, i) => (i < pas || c === " " ? c : SIGNES[(Math.random() * SIGNES.length) | 0])).join(""));
      if (pas >= texte.length) clearInterval(minuteur.current);
    }, 32);
  }, [texte]);
  useEffect(() => { jouer(); return () => clearInterval(minuteur.current); }, [jouer]);
  // le vrai texte réserve la place (rien ne bouge) et reste lisible par les lecteurs d'écran
  return (
    <span className="t-brouille" onPointerEnter={jouer}>
      <span>{texte}</span><span aria-hidden>{vu}</span>
    </span>
  );
}

/** Titre géant : des lignes décalées entre deux blocs gris ; les lettres montent une à une. */
export function Geant({ lignes }: { lignes: string[] }) {
  const long = Math.max(8, ...lignes.map((l) => l.length));
  return (
    <h1 className="t-geant" aria-label={lignes.join(" ")} style={{ fontSize: `clamp(30px, ${(128 / long).toFixed(2)}vw, 156px)` }}>
      {lignes.map((ligne, n) => (
        <span key={n} className="t-ligne" aria-hidden style={{ "--d": `${0.1 + n * 0.2}s`, "--g": n ? 1.6 : 0.4, "--dr": n ? 0.8 : 2 } as React.CSSProperties}>
          <i className="t-bloc" />
          <span className="t-mot">{[...ligne].map((c, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{c}</span>)}</span>
          <i className="t-bloc" />
        </span>
      ))}
    </h1>
  );
}

const LIENS = [
  { href: "/profil.html", nom: "ACCUEIL", note: "Ton atelier" },
  { href: "#plans", nom: "PLANS", note: "Les tiens et tes favoris", moi: true },
  { href: "#modeles", nom: "MODÈLES", note: "Commencer", moi: true },
  { href: "/galerie.html", nom: "GALERIE", note: "Les apparts des autres" },
  { href: "/index.html", nom: "JOUER", note: "Ouvrir l'éditeur 3D" },
];

export function Barre({ pseudo, chezMoi }: { pseudo: string; chezMoi: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const { data: moi } = useMoi();
  const nv = niveau(moi?.profil?.xp || 0);
  const { version, choisir } = usePolice();
  return (
    <Dialog.Root open={ouvert} onOpenChange={setOuvert} modal={false}>
      <header className="t-barre">
        <a href="/profil.html" className="t-marque" aria-label="My little house, accueil">
          <svg viewBox="0 0 48 26" aria-hidden><path d="M1 26V1h23v25M24 7h11v19M35 16h12v10" /></svg>
          <span>MY LITTLE<br />HOUSE</span>
        </a>
        {moi && <p className="t-etiquette t-chiffres">NIV. {nv.n} · {nv.xp} XP · {moi.likesRecus} CŒUR{moi.likesRecus > 1 ? "S" : ""}</p>}
        <div role="group" aria-label="Version des polices" className="t-polices">
          <span className="t-etiquette">{version.nom}</span>
          {VERSIONS.map((v) => (
            <button key={v.id} type="button" aria-pressed={v.id === version.id} aria-label={"Version " + v.nom} title={v.nom}
              style={{ fontFamily: v.phrases.mono[1] }} onClick={() => choisir(v)}>Aa</button>
          ))}
        </div>
        <Dialog.Trigger className="t-menu">{ouvert ? "FERMER" : "MENU"}<i /></Dialog.Trigger>
      </header>
      <Dialog.Content className="t-index" aria-describedby={undefined} onInteractOutside={(e) => e.preventDefault()}>
        <Dialog.Title className="sr-only">Index</Dialog.Title>
        <nav aria-label="Navigation">
          {LIENS.filter((l) => chezMoi || !l.moi).map((l) => (
            <a key={l.nom} href={l.href} onClick={() => setOuvert(false)}><b><Brouille texte={l.nom} /></b><small>{l.note}</small></a>
          ))}
          <button type="button" onClick={deconnecter}><b><Brouille texte="SORTIR" /></b><small>Se déconnecter ({pseudo})</small></button>
        </nav>
      </Dialog.Content>
    </Dialog.Root>
  );
}

const PHASES = [
  { nom: "Tracer", debut: 0, arret: 0.22, texte: "Le plan à plat : murs, cotes et surfaces." },
  { nom: "Élever", debut: 0.26, arret: 0.5, texte: "La feuille bascule, les murs montent." },
  { nom: "Meubler", debut: 0.5, arret: 0.75, texte: "Les meubles se posent un à un." },
  { nom: "Habiter", debut: 0.76, arret: 1, texte: "La matière arrive : chêne, terre cuite, sauge." },
];

/** Dessin d'un plan : il se reconstruit quand il arrive à l'écran, et à nouveau au survol de sa ligne. */
export function Dessin({ plan }: { plan: Plan }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const { data, isLoading } = useDessin(plan.id, plan.maj);
  useEffect(() => {
    if (!data) return;
    const cv = toile.current!, ligne = cv.closest("li") || cv;
    let p = calme() ? 1 : 0, image = 0, depart = 0;
    const peindre = () => { const { x, W, Hc } = ajuster(cv); dessiner(x, W, Hc, data, p, 0, true); };
    const pas = (t: number) => {
      depart ||= t;
      p = Math.min(1, (t - depart) / 3600);
      peindre();
      if (p < 1) image = requestAnimationFrame(pas);
    };
    const jouer = () => { if (calme()) return; cancelAnimationFrame(image); depart = 0; image = requestAnimationFrame(pas); };
    const taille = new ResizeObserver(peindre);
    taille.observe(cv);
    const vue = new IntersectionObserver(([e]) => { if (e.isIntersecting) { vue.disconnect(); jouer(); } }, { threshold: 0.6 });
    vue.observe(cv);
    ligne.addEventListener("pointerenter", jouer);
    return () => { cancelAnimationFrame(image); taille.disconnect(); vue.disconnect(); ligne.removeEventListener("pointerenter", jouer); };
  }, [data]);
  if (data) return <canvas ref={toile} className="t-dessin" aria-hidden />;
  return <span className="t-etiquette t-mine">{isLoading ? "…" : "PAGE BLANCHE"}</span>;
}

/** Ton plan qui se construit au défilement. Sans plan dessiné, on montre l'appartement d'exemple. */
export function Maison({ plan, children }: { plan?: Plan; children: React.ReactNode }) {
  const section = useRef<HTMLElement>(null), colle = useRef<HTMLDivElement>(null), toile = useRef<HTMLCanvasElement>(null);
  const repeindre = useRef<() => void>(() => {});
  const souris = useRef(0), avance = useRef(0);
  const [prog, setProg] = useState(0);
  const sien = useDessin(plan?.id, plan?.maj);
  const [exemple, setExemple] = useState<ReturnType<typeof preparer>>(null);
  const sansPlan = !plan || (!sien.isLoading && !sien.data);
  useEffect(() => {
    if (sansPlan && !exemple) fetch("/mon-appart.json").then((r) => r.json()).then((j) => setExemple(preparer(j))).catch(() => {});
  }, [sansPlan, exemple]);
  const data = sien.data || (sansPlan ? exemple : null);

  useEffect(() => {
    let outils = ajuster(toile.current!);
    const peindre = () => dessiner(outils.x, outils.W, outils.Hc, data, avance.current, souris.current);
    repeindre.current = peindre;
    const defiler = () => {
      const r = section.current!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (78 - r.top) / (r.height - colle.current!.offsetHeight)));
      avance.current = p;
      setProg(p);
      peindre();
    };
    const taille = new ResizeObserver(() => { outils = ajuster(toile.current!); defiler(); });
    taille.observe(toile.current!);
    addEventListener("scroll", defiler, { passive: true });
    document.fonts?.ready.then(defiler);
    return () => { taille.disconnect(); removeEventListener("scroll", defiler); };
  }, [data]);

  const phase = PHASES.filter((f) => prog >= f.debut).length - 1;
  const aller = (arret: number) => {
    const s = section.current!;
    const haut = s.getBoundingClientRect().top + scrollY - 78;
    scrollTo({ top: haut + (s.offsetHeight - colle.current!.offsetHeight) * arret, behavior: calme() ? "auto" : "smooth" });
  };

  return (
    <section ref={section} className="t-maison" aria-label="De la ligne à la maison">
      <div ref={colle} className="t-colle">
        <div className="t-feuille">
          <ol className="t-phases">
            {PHASES.map((f, i) => (
              <li key={f.nom}>
                <button type="button" aria-current={i === phase ? "step" : undefined} onClick={() => aller(f.arret)}
                  style={{ "--a": Math.min(1, Math.max(0, (prog - f.debut) / ((PHASES[i + 1]?.debut ?? 1) - f.debut))) } as React.CSSProperties}>
                  <b>0{i + 1}</b> {f.nom}
                </button>
              </li>
            ))}
          </ol>
          <canvas ref={toile} role="img" aria-label={"Le plan « " + (sien.data ? plan!.titre : "exemple") + " » qui se dessine, s'élève, se meuble puis prend ses couleurs"}
            onPointerMove={(e) => {
              if (calme()) return;
              const r = e.currentTarget.getBoundingClientRect();
              souris.current = (e.clientX - r.left) / r.width - 0.5;
              repeindre.current();
            }} />
          <p className="t-etiquette t-legende"><Brouille texte={PHASES[phase].texte} /></p>
          <p className="t-etiquette t-avance">{sien.data ? "" : "EXEMPLE · "}{String(Math.round(prog * 100)).padStart(3, "0")} %</p>
          <div className="t-cartouche">{children}</div>
        </div>
      </div>
    </section>
  );
}
