// L'accueil a son propre style (public/accueil/accueil.css) : ni Tailwind, ni l'enveloppe des autres pages.
import { afficher } from "@/components/Travees";
import { Profil } from "@/pages/Profil";
import { allerConnexion, sessionActuelle } from "@/lib/session";

if (!sessionActuelle()) allerConnexion();
else afficher(<Profil />);
