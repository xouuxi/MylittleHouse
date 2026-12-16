// Données serveur avec TanStack Query : cache partagé, rechargement au retour sur l'onglet,
// mises à jour optimistes pour les cœurs et les favoris (l'écran réagit tout de suite).
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { plans } from "./api";
import { preparer } from "./maison";
import type { Plan, ReponseGalerie, ReponseMoi, ReponseProfil } from "./types";

export const cles = {
  moi: ["moi"] as const,
  galerie: ["galerie"] as const,
  profil: (pseudo: string) => ["profil", pseudo.toLowerCase()] as const,
};

export const useMoi = (actif = true) => useQuery({ queryKey: cles.moi, queryFn: () => plans<ReponseMoi>({ op: "moi" }), enabled: actif });
export const useGalerie = (actif = true) => useQuery({ queryKey: cles.galerie, queryFn: () => plans<ReponseGalerie>({ op: "galerie" }), enabled: actif });
/** Le plan lui-même (pièces et meubles), pour le redessiner. null si le plan est encore vide. */
export const useDessin = (id?: string, maj?: number) => useQuery({
  queryKey: ["contenu", id, maj], enabled: !!id, staleTime: Infinity,
  queryFn: async () => {
    const r = await plans<{ contenu: string | null }>({ op: "contenu", planId: id });
    return r.contenu ? preparer(JSON.parse(r.contenu)) : null;
  },
});

export const useProfil = (pseudo: string, actif = true) =>
  useQuery({ queryKey: cles.profil(pseudo), queryFn: () => plans<ReponseProfil>({ op: "profil", pseudo }), enabled: actif });

/** Ce que la carte doit savoir : qui je suis, ce que j'aime, ce que j'ai gardé. */
export interface EtatJoueur {
  moi: string;
  aime: Set<string>;
  favoris: Set<string>;
}

// Applique une modification de plan dans toutes les listes en cache.
function majPlanPartout(qc: QueryClient, id: string, f: (p: Plan) => Plan) {
  const liste = (l: Plan[]) => l.map((p) => (p.id === id ? f(p) : p));
  qc.setQueryData<ReponseGalerie>(cles.galerie, (d) => d && { ...d, plans: liste(d.plans) });
  qc.setQueryData<ReponseMoi>(cles.moi, (d) => d && { ...d, plans: liste(d.plans), favoris: liste(d.favoris) });
  qc.setQueriesData<ReponseProfil>({ queryKey: ["profil"] }, (d) => d && { ...d, plans: liste(d.plans) });
}

function basculerDans(qc: QueryClient, champ: "aime" | "favoris", id: string, oui: boolean) {
  const f = (l: string[]) => (oui ? [...new Set([...l, id])] : l.filter((x) => x !== id));
  qc.setQueryData<ReponseGalerie>(cles.galerie, (d) => d && { ...d, [champ]: f(d[champ]) });
  qc.setQueryData<ReponseMoi>(cles.moi, (d) => d && (champ === "aime" ? { ...d, aime: f(d.aime) } : { ...d, favorisIds: f(d.favorisIds) }));
}

const instantane = (qc: QueryClient) => qc.getQueriesData({ predicate: () => true });
const restaurer = (qc: QueryClient, s: ReturnType<typeof instantane>) => s.forEach(([k, v]) => qc.setQueryData(k, v));
const erreur = (e: Error) => toast.error(e.message);

export function useAimer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { plan: Plan; aime: boolean }) => plans<{ aime: boolean; likes: number }>({ op: "aimer", planId: p.plan.id }),
    onMutate: async ({ plan, aime }) => {
      await qc.cancelQueries();
      const avant = instantane(qc);
      basculerDans(qc, "aime", plan.id, !aime);
      majPlanPartout(qc, plan.id, (p) => ({ ...p, likes: Math.max(0, p.likes + (aime ? -1 : 1)) }));
      return avant;
    },
    onSuccess: (r, { plan }) => {
      basculerDans(qc, "aime", plan.id, r.aime);
      majPlanPartout(qc, plan.id, (p) => ({ ...p, likes: r.likes }));
    },
    onError: (e, _v, avant) => { if (avant) restaurer(qc, avant); erreur(e); },
    onSettled: () => qc.invalidateQueries({ queryKey: cles.moi }),
  });
}

export function useFavori() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { plan: Plan; favori: boolean }) => plans<{ favori: boolean }>({ op: "favori", planId: p.plan.id }),
    onMutate: async ({ plan, favori }) => {
      await qc.cancelQueries();
      const avant = instantane(qc);
      basculerDans(qc, "favoris", plan.id, !favori);
      return avant;
    },
    onSuccess: (r, { plan }) => {
      basculerDans(qc, "favoris", plan.id, r.favori);
      toast(r.favori ? "Ajouté à tes favoris" : "Retiré de tes favoris");
    },
    onError: (e, _v, avant) => { if (avant) restaurer(qc, avant); erreur(e); },
    onSettled: () => qc.invalidateQueries({ queryKey: cles.moi }),
  });
}

export function useVisibilite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (plan: Plan) => plans<{ public: boolean }>({ op: "visibilite", planId: plan.id, public: !plan.public }),
    onSuccess: (r, plan) => {
      majPlanPartout(qc, plan.id, (p) => ({ ...p, public: r.public }));
      toast(r.public ? "Ton plan est dans la galerie !" : "Ton plan est redevenu privé.");
      qc.invalidateQueries({ queryKey: cles.galerie });
    },
    onError: erreur,
  });
}

export function useSupprimer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (plan: Plan) => plans({ op: "supprimer", planId: plan.id }),
    // La carte part tout de suite ; elle revient si le serveur refuse.
    onMutate: async (plan) => {
      await qc.cancelQueries();
      const avant = instantane(qc);
      qc.setQueryData<ReponseMoi>(cles.moi, (d) => d && { ...d, plans: d.plans.filter((p) => p.id !== plan.id) });
      return avant;
    },
    onSuccess: () => toast("Plan supprimé."),
    onError: (e, _v, avant) => { if (avant) restaurer(qc, avant); erreur(e); },
    onSettled: () => qc.invalidateQueries(),
  });
}

export function useCopier() {
  return useMutation({
    mutationFn: (plan: Plan) => plans<{ id: string }>({ op: "copier", planId: plan.id }),
    onSuccess: (r) => {
      toast("Copié chez toi ! Ouverture…");
      setTimeout(() => (location.href = "/index.html?plan=" + r.id), 700);
    },
    onError: erreur,
  });
}

export function useCreer() {
  return useMutation({
    mutationFn: (_modele?: string) => plans<{ id: string }>({ op: "creer" }),
    // Avec un modèle, le jeu l'applique tout seul au démarrage (voir public/jeu-serveur.js).
    onSuccess: (r, modele) => (location.href = "/index.html?plan=" + r.id + "&nouveau=1" + (modele ? "&modele=" + encodeURIComponent(modele) : "")),
    onError: erreur,
  });
}
