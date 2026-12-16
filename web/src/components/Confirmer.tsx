import { useState, type ReactNode } from "react";
import { Bouton } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Petite fenêtre « Es-tu sûr·e ? ». Le déclencheur reçoit la fonction qui l'ouvre. */
export function Confirmer({ titre, texte, oui, surOui, children }: {
  titre: string; texte: string; oui: ReactNode; surOui: () => void; children: (ouvrir: () => void) => ReactNode;
}) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <Dialog open={ouvert} onOpenChange={setOuvert}>
      {children(() => setOuvert(true))}
      <DialogContent open={ouvert}>
        <DialogTitle>{titre}</DialogTitle>
        <DialogDescription>{texte}</DialogDescription>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <DialogClose asChild><Bouton>Annuler</Bouton></DialogClose>
          <Bouton variant="danger" autoFocus onClick={() => { setOuvert(false); surOui(); }}>{oui}</Bouton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
