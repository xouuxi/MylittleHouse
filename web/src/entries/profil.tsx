// L'accueil est ouvert à tous ; seul le profil d'un autre joueur (?u=) demande un compte.
// L'accueil a son propre style (public/accueil/accueil.css) : ni Tailwind, ni l'enveloppe des autres pages.
import { afficher } from "@/components/Travees";
import { Profil } from "@/pages/Profil";
import { allerConnexion, sessionActuelle } from "@/lib/session";

if (!sessionActuelle() && new URLSearchParams(location.search).has("u")) allerConnexion();
else afficher(<Profil />);
