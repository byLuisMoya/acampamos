<script setup>
import { NORMATIVA_CCAA, NORMATIVA_GENERAL } from "../datos/normativa.js";
import { migasJsonLd, useSeo } from "../composables/useSeo.js";
import { SITIO } from "../config.js";

const comunidades = Object.entries(NORMATIVA_CCAA)
  .map(([clave, n]) => ({ clave, ...n }))
  .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

const ETIQUETA = {
  prohibida: "🚫 Acampada libre prohibida",
  regulada: "⚠️ Prohibida, con excepciones",
  permitida: "✅ Zonas gratuitas con permiso"
};

const tonos = ["", "tono-terracota", "tono-mostaza", "tono-cielo"];

useSeo({
  titulo: "Normativa de acampada libre en España por comunidad autónoma",
  descripcion:
    "Dónde se puede acampar en España: normativa de acampada libre, vivac y autocaravanas de las 17 comunidades autónomas, explicada en lenguaje sencillo y con enlaces a los permisos oficiales.",
  ruta: "/normativa",
  datos: [
    migasJsonLd([
      { nombre: "Inicio", ruta: "/" },
      { nombre: "Normativa", ruta: "/normativa" }
    ]),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Normativa de acampada por comunidad autónoma",
      numberOfItems: comunidades.length,
      itemListElement: comunidades.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `Acampada libre en ${c.nombre}`,
        url: `${SITIO.url}/normativa/${c.clave}`
      }))
    }
  ]
});
</script>

<template>
  <main class="vista vista-texto">
    <div class="contenido">
      <p class="migas">
        <router-link to="/">Inicio</router-link><span>›</span>Normativa
      </p>

      <h1 class="titulo-seccion">📜 ¿Dónde puedo acampar en España?</h1>
      <p class="entradilla">
        Resumen fácil de entender, comunidad por comunidad. La norma general en España es simple:
        <strong>acampar libremente está prohibido casi en todas partes</strong>, pero hay excepciones
        (vivac de montaña, zonas habilitadas y permisos gratuitos). Aquí te lo explicamos sin
        lenguaje legal.
      </p>

      <h2 class="titulo-seccion">Las 6 reglas que valen en toda España</h2>
      <div class="tarjetas-basicas">
        <article v-for="(r, i) in NORMATIVA_GENERAL" :key="r.titulo" class="tarjeta" :class="tonos[i % 4]">
          <h3><span class="insignia" aria-hidden="true">{{ r.icono }}</span>{{ r.titulo }}</h3>
          <p>{{ r.texto }}</p>
        </article>
      </div>

      <h2 class="titulo-seccion">Elige tu comunidad autónoma</h2>
      <p>Cada comunidad tiene su propia norma. Toca la tuya para ver el detalle:</p>

      <nav class="rejilla-ccaa" aria-label="Normativa por comunidad autónoma">
        <router-link
          v-for="c in comunidades"
          :key="c.clave"
          class="tarjeta-ccaa"
          :class="c.estado"
          :to="`/normativa/${c.clave}`"
        >
          <h3>{{ c.nombre }}</h3>
          <p>{{ ETIQUETA[c.estado] }}</p>
        </router-link>
      </nav>

      <div class="aviso">
        ⚠️ <strong>Aviso importante:</strong> esta información es un <em>resumen orientativo</em> con
        fines informativos y puede haber cambiado. Antes de acampar, comprueba siempre la normativa
        vigente de la comunidad autónoma, del ayuntamiento y del espacio natural concreto (parque
        nacional, natural o Red Natura 2000). Acampamos no se hace responsable de sanciones.
      </div>
    </div>
  </main>
</template>
