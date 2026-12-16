// Enveloppe commune des pages : données serveur (TanStack Query), infobulles, notifications (Sonner), décor.
// Toute la page vit dans un grand cadre de verre : le décor ne se voit plus qu'en bordure.
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FondDecor } from "@/components/Decor";
import { Entete, type Onglet } from "@/components/Entete";
import { allerConnexion, sessionActuelle } from "@/lib/session";
import { styleChoisi } from "@/lib/style";
import "@/styles.css";

const client = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: true, retry: (n, e: any) => n < 2 && !(e?.status >= 400 && e?.status < 500) },
  },
});

// flottant : pas de grand cadre autour de la page ; la barre et chaque bloc sont des cartes à part, avec du vide entre elles.
export function monter(page: ReactNode, { protegee = true, onglet = "" as Onglet, entete = true, flottant = false, theme = "" } = {}) {
  if (theme) { document.documentElement.dataset.theme = theme; document.documentElement.dataset.style = styleChoisi(); } // « jeu » : le style clair de l'éditeur 3D
  if (protegee && !sessionActuelle()) return allerConnexion();
  createRoot(document.getElementById("racine")!).render(
    <StrictMode>
      <QueryClientProvider client={client}>
        <TooltipProvider delayDuration={300}>
          {!theme && <FondDecor />}
          {theme === "trait" ? page /* la page dessine sa propre barre, sur toute la largeur */ : flottant ? (
            <div className="mx-auto my-5 flex w-[min(1360px,calc(100%-40px))] flex-col gap-6 max-sm:my-2 max-sm:w-[calc(100%-16px)] max-sm:gap-4">
              {entete && <Entete actif={onglet} flottant />}
              {page}
            </div>
          ) : (
          <div className="cadre mx-auto my-5 flex min-h-[calc(100vh-40px)] w-[min(1360px,calc(100%-40px))] flex-col rounded-[28px] max-sm:my-2 max-sm:min-h-[calc(100vh-16px)] max-sm:w-[calc(100%-16px)] max-sm:rounded-[22px]">
            {entete && <Entete actif={onglet} />}
            <div className="flex-1">{page}</div>
          </div>
          )}
          <Toaster position="bottom-center" toastOptions={{
            unstyled: true,
            classNames: { toast: "flex items-center gap-2 rounded-full border border-white/36 bg-white/18 px-5 py-2.5 text-[13px] font-medium text-white shadow-carte backdrop-blur-[26px]" },
          }} />
        </TooltipProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
