// Carte d'un plan (profil + galerie). Toute l'image ouvre le plan ; en bas, une seule rangée de boutons de même hauteur.
import type { Ref } from "react";
import { Copy, Eye, Globe, Heart, Lock, Pencil, Star, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Bouton } from "@/components/ui/button";
import { Infobulle } from "@/components/ui/tooltip";
import { Confirmer } from "@/components/Confirmer";
import { useAimer, useCopier, useFavori, useSupprimer, useVisibilite, type EtatJoueur } from "@/lib/requetes";
import type { Plan } from "@/lib/types";
import { cn, dateCourte, pluriel } from "@/lib/utils";

const lienProfil = (pseudo: string) => "/profil.html?u=" + encodeURIComponent(pseudo);
const souligne = "text-white underline decoration-white/45 underline-offset-[3px] transition-colors hover:decoration-white";

// ref transmise à l'article : AnimatePresence (mode popLayout) en a besoin pour animer la sortie.
export function CartePlan({ plan: p, etat, proprio = false, index = 0, ref }: { plan: Plan; etat: EtatJoueur; proprio?: boolean; index?: number; ref?: Ref<HTMLElement> }) {
  const moi = p.owner === etat.moi;
  const ouvrir = moi ? "/index.html?plan=" + p.id : "/index.html?voir=" + p.id;
  const aime = etat.aime.has(p.id), fav = etat.favoris.has(p.id);
  const aimer = useAimer(), favori = useFavori(), visibilite = useVisibilite(), supprimer = useSupprimer(), copier = useCopier();

  return (
    <motion.article ref={ref} layout
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
      transition={{ duration: 0.45, delay: Math.min(index, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      className="verre group flex flex-col overflow-hidden rounded-verre transition-shadow duration-300 hover:shadow-carte">
      <a href={ouvrir} aria-label={(moi ? "Ouvrir « " : "Visiter en 3D « ") + p.titre + " »"}
        className="relative block aspect-[4/3] overflow-hidden bg-white/10 outline-none focus-visible:shadow-[inset_0_0_0_3px_rgba(255,255,255,.6)]">
        {p.photo
          ? <img src={p.photo} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]" />
          : <span className="absolute inset-0 grid place-items-center font-titre text-lg text-white/80 italic">Pas encore de photo</span>}
        {/* Dégradé doux sous les puces pour qu'elles restent lisibles sur toutes les photos */}
        <span className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[rgba(24,16,26,.28)] to-transparent" />
        {proprio && (
          <span className="etiquette sans-ombre-texte absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-encre [&_svg]:size-3">
            {p.public ? <><Globe /> Public</> : <><Lock /> Privé</>}
          </span>
        )}
        <span className="pointer-events-none absolute inset-0 grid place-items-center bg-[rgba(24,16,26,0)] opacity-0 transition-all duration-300 group-hover:bg-[rgba(24,16,26,.16)] group-hover:opacity-100">
          <span className="verre inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-[11.5px] font-medium tracking-[0.04em]">
            {moi ? <><Pencil className="size-3.5" /> Ouvrir</> : <><Eye className="size-3.5" /> Visiter en 3D</>}
          </span>
        </span>
      </a>

      <div className="flex flex-1 flex-col gap-1 border-t border-white/30 px-4 pt-3.5 pb-4">
        <h3 className="m-0 truncate font-titre text-xl leading-[1.15] font-normal" title={p.titre}>{p.titre}</h3>
        <p className="doux m-0 text-[12.5px]">
          {proprio
            ? <>Modifié le {dateCourte(p.maj)}</>
            : <>par <a className={souligne} href={lienProfil(p.pseudo)}>{p.pseudo}</a> · {dateCourte(p.maj)}</>}
          {" · "}{pluriel(p.pieces, "pièce")} · {pluriel(p.objets, "objet")}
        </p>
        {p.copieDe && (
          <p className="m-0 inline-flex items-center gap-1 text-[12px] text-white/72">
            <Copy className="size-3" /> inspiré de <a className={souligne} href={lienProfil(p.copieDe.pseudo)}>{p.copieDe.pseudo}</a>
          </p>
        )}

        <div className="mt-auto flex items-center gap-1.5 pt-3">
          {proprio ? (
            <>
              <Bouton asChild taille="petit" variant="plein" className="flex-1"><a href={ouvrir}><Pencil /> Ouvrir</a></Bouton>
              <Infobulle texte={p.public ? "Retirer de la galerie (redevient privé)" : "Montrer dans la galerie"}>
                <Bouton taille="petit" disabled={visibilite.isPending} onClick={() => visibilite.mutate(p)}>
                  {p.public ? <><Lock /> Retirer</> : <><Globe /> Publier</>}
                </Bouton>
              </Infobulle>
              <Confirmer titre="Supprimer ce plan ?" texte={"« " + p.titre + " » sera effacé pour toujours, avec ses cœurs."}
                oui={<><Trash2 /> Supprimer</>} surOui={() => supprimer.mutate(p)}>
                {(ouvrirFenetre) => (
                  <Infobulle texte="Supprimer ce plan">
                    <Bouton taille="icone-petit" variant="danger" aria-label="Supprimer ce plan" disabled={supprimer.isPending} onClick={ouvrirFenetre}><Trash2 /></Bouton>
                  </Infobulle>
                )}
              </Confirmer>
            </>
          ) : (
            <>
              <Infobulle texte={aime ? "Je n'aime plus" : "J'aime"}>
                <Bouton taille="petit" variant={aime ? "actif" : "verre"} aria-pressed={aime} aria-label={"J'aime · " + pluriel(p.likes, "cœur")}
                  onClick={() => (moi ? toast("Tu ne peux pas aimer ton propre plan.") : aimer.mutate({ plan: p, aime }))}>
                  <motion.span key={String(aime)} initial={{ scale: aime ? 1.35 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 22 }} className="inline-flex">
                    <Heart className={cn(aime && "fill-current")} />
                  </motion.span>
                  {p.likes}
                </Bouton>
              </Infobulle>
              <Infobulle texte={fav ? "Retirer de mes favoris" : "Garder dans mes favoris"}>
                <Bouton taille="icone-petit" variant={fav ? "plein" : "verre"} aria-pressed={fav} aria-label={fav ? "Retirer de mes favoris" : "Garder dans mes favoris"}
                  onClick={() => favori.mutate({ plan: p, favori: fav })}>
                  <Star className={cn(fav && "fill-current")} />
                </Bouton>
              </Infobulle>
              <Infobulle texte="Copier ce plan chez moi pour le modifier">
                <Bouton taille="petit" className="ml-auto" disabled={copier.isPending || copier.isSuccess} onClick={() => copier.mutate(p)}>
                  <Copy /> Copier
                </Bouton>
              </Infobulle>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}
