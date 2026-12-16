// L'accueil est ouvert à tous ; seul le profil d'un autre joueur (?u=) demande un compte.
// Le style est en Tailwind (web/src/accueil.css), sans l'enveloppe des pages Brume.
import { afficher } from "@/components/Travees";
import { Profil } from "@/pages/Profil";
import { allerConnexion, sessionActuelle } from "@/lib/session";

if (!sessionActuelle() && new URLSearchParams(location.search).has("u")) allerConnexion();
else afficher(<Profil />);
