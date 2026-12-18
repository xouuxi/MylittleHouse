// Enveloppe de la page d'administration (seule page restée en style « Brume ») : données serveur, notifications, décor fixe.
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { FondDecor } from "@/components/Decor";
import "@/styles.css";

const client = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: true, retry: (n, e: any) => n < 2 && !(e?.status >= 400 && e?.status < 500) },
  },
});

export function monter(page: ReactNode) {
  createRoot(document.getElementById("racine")!).render(
    <StrictMode>
      <QueryClientProvider client={client}>
        <FondDecor />
        <div className="cadre mx-auto my-5 flex min-h-[calc(100vh-40px)] w-[min(1360px,calc(100%-40px))] flex-col rounded-[28px] max-sm:my-2 max-sm:min-h-[calc(100vh-16px)] max-sm:w-[calc(100%-16px)] max-sm:rounded-[22px]">
          <div className="flex-1">{page}</div>
        </div>
        <Toaster position="bottom-center" toastOptions={{
          unstyled: true,
          classNames: { toast: "flex items-center gap-2 rounded-full border border-white/36 bg-white/18 px-5 py-2.5 text-[13px] font-medium text-white shadow-carte backdrop-blur-[26px]" },
        }} />
      </QueryClientProvider>
    </StrictMode>,
  );
}
