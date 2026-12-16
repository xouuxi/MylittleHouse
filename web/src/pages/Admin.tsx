// Modération. La clé admin reste seulement dans cet onglet (sessionStorage).
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { EyeOff, Heart, KeyRound, ShieldCheck, ShieldOff, UserX } from "lucide-react";
import { toast } from "sonner";
import { Bouton } from "@/components/ui/button";
import { Champ } from "@/components/ui/input";
import { Confirmer } from "@/components/Confirmer";
import { Chiffre, GrilleFantome, Page, Panneau, Titre } from "@/components/Divers";
import { ErreurApi } from "@/lib/api";

interface Stats { base: string; joueurs: number; plans: number; publics: number; cles: number }
interface PlanAdmin { id: string; owner: string; pseudo: string; titre: string; at?: number; likes: number; photo: string }

async function appel<T>(cle: string, body: object): Promise<T> {
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": cle }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErreurApi(j.erreur || "HTTP " + r.status, r.status);
  return j as T;
}

export function Admin() {
  const [cle, setCle] = useState(() => sessionStorage.getItem("admin.cle") || "");
  const [saisie, setSaisie] = useState("");
  const qc = useQueryClient();

  const donnees = useQuery({
    queryKey: ["admin", cle],
    enabled: !!cle,
    retry: false,
    queryFn: async () => {
      const [stats, g] = await Promise.all([appel<Stats>(cle, { op: "stats" }), appel<{ plans: PlanAdmin[]; bannis: string[] }>(cle, { op: "galerie" })]);
      sessionStorage.setItem("admin.cle", cle);
      return { stats, plans: [...g.plans].sort((a, b) => (b.at || 0) - (a.at || 0)), bannis: g.bannis };
    },
  });
  const agir = useMutation({
    mutationFn: (body: object) => appel(cle, body),
    onSuccess: () => { toast("C'est fait."); qc.invalidateQueries({ queryKey: ["admin"] }); },
    onError: (e) => toast.error("Erreur : " + e.message),
  });

  const ouvrir = (e: FormEvent) => { e.preventDefault(); setCle(saisie); };
  const d = donnees.data;
  const connecte = !!d;

  return (
    <Page className="max-w-[960px]">
      <Titre className="mb-5 inline-flex items-center gap-2.5"><ShieldCheck className="size-7" strokeWidth={1.4} /> Modération</Titre>

      {!connecte && (
        <Panneau className="max-w-[480px]">
          <form onSubmit={ouvrir} className="flex flex-wrap items-end gap-2">
            <label className="min-w-[220px] flex-1">
              <span className="etiquette mb-1 block text-white/85">Clé admin</span>
              <Champ type="password" autoComplete="current-password" required value={saisie} onChange={(e) => setSaisie(e.target.value)} />
            </label>
            <Bouton type="submit" variant="plein" disabled={donnees.isFetching}><KeyRound /> Ouvrir</Bouton>
          </form>
          {donnees.error && <p role="alert" className="mt-3 mb-0 font-semibold text-rose-pale">Erreur : {donnees.error.message}</p>}
        </Panneau>
      )}
      {cle && donnees.isPending && <GrilleFantome />}

      {d && (
        <>
          <Panneau className="mb-6 flex flex-wrap gap-x-8 gap-y-4">
            {([["Base", d.stats.base], ["Joueurs", d.stats.joueurs], ["Plans", d.stats.plans], ["Publics", d.stats.publics], ["Clés", d.stats.cles]] as const).map(([t, v]) => (
              <Chiffre key={t} valeur={v} texte={t} />
            ))}
          </Panneau>

          <Panneau>
            <Titre as="h2" className="mb-4">Plans publics</Titre>
            {!d.plans.length && <p className="text-white/80">Aucun plan public.</p>}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3.5">
              <AnimatePresence mode="popLayout">
                {d.plans.map((a) => (
                  <motion.div layout key={a.id} exit={{ opacity: 0, scale: 0.95 }} className="verre overflow-hidden rounded-verre">
                    {a.photo ? <img src={a.photo} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" /> : <div className="aspect-[4/3] bg-white/10" />}
                    <div className="space-y-1 p-3">
                      <b className="block font-titre text-lg font-normal">{a.titre || "(sans titre)"}</b>
                      <div className="text-[13px] text-white/80">par {a.pseudo || "?"} · <Heart className="inline size-3 fill-current" /> {a.likes}</div>
                      <small className="block break-all text-white/65">{a.owner} · {new Date(a.at || 0).toLocaleString("fr-CH")}</small>
                      <div className="flex flex-wrap gap-1.5 pt-1.5">
                        <Confirmer titre="Retirer ce plan ?" texte="Il quitte la galerie et redevient privé." oui={<><EyeOff /> Retirer</>}
                          surOui={() => agir.mutate({ op: "retirer", planId: a.id })}>
                          {(o) => <Bouton taille="petit" onClick={o}><EyeOff /> Retirer</Bouton>}
                        </Confirmer>
                        <Confirmer titre="Bloquer ce joueur ?" texte="Tous ses plans quittent la galerie et il ne pourra plus se connecter ni publier."
                          oui={<><UserX /> Bloquer</>} surOui={() => agir.mutate({ op: "bannir", id: a.owner, oui: true })}>
                          {(o) => <Bouton taille="petit" variant="danger" onClick={o}><UserX /> Bloquer le joueur</Bouton>}
                        </Confirmer>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </Panneau>

          <Panneau className="mt-[22px]">
            <Titre as="h2" className="mb-4">Joueurs bloqués</Titre>
            {d.bannis.length ? (
              <ul className="m-0 grid list-none gap-2 p-0">
                {d.bannis.map((id) => (
                  <li key={id} className="flex flex-wrap items-center gap-2 break-all">
                    {id}
                    <Confirmer titre="Débloquer ce joueur ?" texte="Il pourra de nouveau se connecter et publier." oui={<><ShieldOff /> Débloquer</>}
                      surOui={() => agir.mutate({ op: "bannir", id, oui: false })}>
                      {(o) => <Bouton taille="petit" onClick={o}><ShieldOff /> Débloquer</Bouton>}
                    </Confirmer>
                  </li>
                ))}
              </ul>
            ) : <p className="m-0 text-white/80">Aucun.</p>}
          </Panneau>
        </>
      )}
    </Page>
  );
}
