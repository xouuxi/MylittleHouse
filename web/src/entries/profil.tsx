// L'accueil est ouvert à tous ; seul le profil d'un autre joueur (?u=) demande un compte.
// Le style est en Tailwind (web/src/accueil.css), sans l'enveloppe des pages Brume.
import { afficher } from "@/components/Travees";
import { Profil } from "@/pages/Profil";
import { allerConnexion, sessionActuelle } from "@/lib/session";

if (!sessionActuelle() && new URLSearchParams(location.search).has("u")) allerConnexion();
else {
  // On attend la vraie police (200 ms au plus) : plus de texte qui change de style après coup.
  const prete = Promise.race([
    Promise.all(["400 13px 'Inter Tight'", "300 13px 'Inter Tight'", "600 13px 'Inter Tight'"].map((f) => document.fonts.load(f))),
    new Promise((r) => setTimeout(r, 1200)),
  ]).catch(() => {});
  prete.then(() => afficher(<Profil />));
}
