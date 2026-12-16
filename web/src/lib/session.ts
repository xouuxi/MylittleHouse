// Session du joueur (Zustand). Même clé et même format que le jeu (public/site.js) :
// une connexion faite ici est reconnue par l'éditeur 3D, et inversement.
import { create } from "zustand";
import type { Session } from "./types";

export const CLE_SESSION = "appart.session.v1";

function lire(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(CLE_SESSION) || "null");
    if (!s || !s.id || !s.token) return null;
    const expire = parseInt(String(s.token).split(".")[0], 36) * 1000;
    return expire > Date.now() ? s : null;
  } catch {
    return null;
  }
}

interface EtatSession {
  session: Session | null;
  connecter: (s: Session) => void;
  oublier: () => void;
}

export const useSession = create<EtatSession>((set) => ({
  session: lire(),
  connecter: (s) => {
    const propre = { id: s.id, token: s.token, pseudo: s.pseudo };
    localStorage.setItem(CLE_SESSION, JSON.stringify(propre));
    set({ session: propre });
  },
  oublier: () => {
    localStorage.removeItem(CLE_SESSION);
    set({ session: null });
  },
}));

// Une autre page (ou le jeu) se connecte / se déconnecte : on suit.
window.addEventListener("storage", (e) => {
  if (e.key === CLE_SESSION) useSession.setState({ session: lire() });
});

export const sessionActuelle = () => lire();

export function allerConnexion() {
  const retour = location.pathname + location.search;
  location.replace("/connexion.html" + (retour && retour !== "/connexion.html" ? "?retour=" + encodeURIComponent(retour) : ""));
}

export function deconnecter() {
  useSession.getState().oublier();
  location.href = "/connexion.html";
}
