// Pages du site (connexion, profil, galerie, admin) : React + TypeScript, construites dans public/.
// L'éditeur 3D (public/index.html + app.js) n'est pas touché par ce build.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

const web = resolve(__dirname, "web");
const serveurJeu = "http://localhost:" + (process.env.PORT_JEU || 3000);

export default defineConfig({
  root: web,
  base: "/",
  publicDir: false, // public/ est la sortie du build : on ne la recopie pas sur elle-même
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": resolve(web, "src") } },
  build: {
    outDir: resolve(__dirname, "public"),
    emptyOutDir: false, // le jeu, les images et les décors vivent aussi dans public/
    assetsDir: "ui",
    rollupOptions: {
      input: {
        connexion: resolve(web, "connexion.html"),
        profil: resolve(web, "profil.html"),
        galerie: resolve(web, "galerie.html"),
        admin: resolve(web, "admin.html"),
      },
    },
  },
  // npm run dev:ui : rechargement à chaud des pages ; l'API, le jeu et les images viennent du serveur local.
  server: {
    port: 5173,
    proxy: {
      "^/(api|fonds|img)/.*": serveurJeu,
      "^/(index\.html|app\.js|jeu-serveur\.js|site\.js|brume\.(js|css)|theme-jeu\.css|mon-appart\.json)": serveurJeu,
    },
  },
});
