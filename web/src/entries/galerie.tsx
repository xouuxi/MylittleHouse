import { afficher } from "@/components/Travees";
import { Galerie } from "@/pages/Galerie";
import { allerConnexion, sessionActuelle } from "@/lib/session";

if (!sessionActuelle()) allerConnexion();
else afficher(<Galerie />);
