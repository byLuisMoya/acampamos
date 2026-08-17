import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { VitePWA } from "vite-plugin-pwa";

/*
  base: por defecto "/" (dominio propio, Netlify, Vercel o GitHub Pages de usuario).
  Para GitHub Pages de proyecto: BASE_PATH=/acampamos/ npm run build
*/
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  base,
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  },
  build: {
    target: "es2020",
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // El mapa pesa: va en su propio trozo para no bloquear la primera pintura.
        manualChunks(id) {
          if (id.includes("leaflet")) return "mapa";
        }
      }
    }
  },
  ssgOptions: {
    script: "async",
    formatting: "minify",
    // El mapa solo existe en el navegador: en el prerender se salta.
    mock: true,
    // Cada comunidad autónoma se prerenderiza como HTML propio: son 18 páginas
    // con contenido único, que es lo que de verdad posiciona en buscadores.
    async includedRoutes() {
      const { rutasEstaticas } = await import("./src/datos/rutas-estaticas.js");
      return rutasEstaticas;
    }
  },
  plugins: [
    vue(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      registerType: "prompt",
      includeAssets: ["favicon.svg", "apple-touch-icon.png", "iconos/*.png"],
      manifest: {
        id: "/",
        name: "Acampamos · Campings y acampada libre en España",
        short_name: "Acampamos",
        description:
          "Mapa gratuito de campings, zonas de acampada libre y áreas de autocaravanas en España, con la normativa de cada comunidad autónoma.",
        lang: "es",
        dir: "ltr",
        start_url: base,
        scope: base,
        display: "standalone",
        orientation: "any",
        background_color: "#FBF6EC",
        theme_color: "#2E5D3B",
        categories: ["travel", "navigation", "lifestyle"],
        icons: [
          { src: "iconos/icono-192.png", sizes: "192x192", type: "image/png" },
          { src: "iconos/icono-512.png", sizes: "512x512", type: "image/png" },
          { src: "iconos/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ],
        shortcuts: [
          { name: "Ver el mapa", url: "/", description: "Campings y zonas de acampada" },
          { name: "Normativa por comunidad", url: "/normativa", description: "Dónde se puede acampar" }
        ]
      },
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico,webmanifest}"],
        // El catálogo pesa ~700 KB: no se precachea, se guarda al usarlo.
        globIgnores: ["**/datos/campings.json", "**/og-acampamos.png"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024
      },
      devOptions: { enabled: false, type: "module" }
    })
  ]
});
