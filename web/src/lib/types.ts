// Formes des réponses de api/plans.js et api/admin.js (inchangées).
export interface Plan {
  id: string;
  owner: string;
  pseudo: string;
  titre: string;
  public: boolean;
  at?: number;
  maj?: number;
  pieces: number;
  objets: number;
  likes: number;
  photo: string;
  copieDe: { id: string; pseudo: string; titre: string } | null;
}

export interface Profil {
  pseudo?: string;
  couleur?: string;
  inscrit?: number;
  xp?: number;
}

export interface ReponseMoi {
  id: string;
  profil: Profil | null;
  plans: Plan[];
  favoris: Plan[];
  aime: string[];
  favorisIds: string[];
  likesRecus: number;
  likesDonnes: number;
}

export interface ReponseGalerie {
  plans: Plan[];
  aime: string[];
  favoris: string[];
  moi: string;
}

export interface ReponseProfil {
  id: string;
  pseudo: string;
  inscrit?: number;
  xp?: number;
  couleur?: string;
  plans: Plan[];
  likesRecus: number;
}

export interface Session {
  id: string;
  token: string;
  pseudo?: string;
}
