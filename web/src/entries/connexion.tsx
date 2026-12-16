import { afficher } from "@/components/Travees";
import { Connexion, retourSur } from "@/pages/Connexion";
import { sessionActuelle } from "@/lib/session";

if (sessionActuelle()) location.replace(retourSur());
else afficher(<Connexion />);
