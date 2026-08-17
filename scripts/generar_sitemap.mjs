/*
  Genera sitemap.xml y robots.txt dentro de dist/ después de compilar.
  La URL del sitio se puede cambiar sin tocar código:
      VITE_SITE_URL=https://acampamos.es npm run build
*/
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { rutasEstaticas } from "../src/datos/rutas-estaticas.js";

const AQUI = dirname(fileURLToPath(import.meta.url));
const DIST = join(AQUI, "..", "dist");

const sitio = (process.env.VITE_SITE_URL || "https://byluismoya.github.io/acampamos").replace(/\/$/, "");
const hoy = new Date().toISOString().slice(0, 10);

const prioridad = (ruta) => {
  if (ruta === "/") return "1.0";
  if (ruta === "/normativa" || ruta === "/guia") return "0.9";
  return "0.8";
};

const urls = rutasEstaticas
  .map(
    (ruta) => `  <url>
    <loc>${sitio}${ruta === "/" ? "/" : ruta}</loc>
    <lastmod>${hoy}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${prioridad(ruta)}</priority>
  </url>`
  )
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

const robots = `# Acampamos — mapa de campings y acampada libre en España
User-agent: *
Allow: /

Sitemap: ${sitio}/sitemap.xml
`;

writeFileSync(join(DIST, "sitemap.xml"), sitemap, "utf-8");
writeFileSync(join(DIST, "robots.txt"), robots, "utf-8");

console.log(`✓ sitemap.xml con ${rutasEstaticas.length} URLs y robots.txt (${sitio})`);
