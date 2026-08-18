<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { NORMATIVA_CCAA, PERMISOS_CCAA } from "../datos/normativa.js";
import { ZONAS_LIBRES } from "../datos/zonas-libres.js";
import { migasJsonLd, useSeo } from "../composables/useSeo.js";
import { SITIO } from "../config.js";

const ruta = useRoute();
const clave = computed(() => String(ruta.params.comunidad || ""));
const ccaa = computed(() => NORMATIVA_CCAA[clave.value] || null);
const permisos = computed(() => PERMISOS_CCAA[clave.value] || []);
const zonas = computed(() => ZONAS_LIBRES.filter((z) => z.ccaa === clave.value));

const ETIQUETA = {
  prohibida: "🚫 Acampada libre prohibida",
  regulada: "⚠️ Prohibida, con excepciones reguladas",
  permitida: "✅ Zonas gratuitas con permiso previo"
};

const otras = computed(() =>
  Object.entries(NORMATIVA_CCAA)
    .filter(([k]) => k !== clave.value)
    .map(([k, n]) => ({ clave: k, nombre: n.nombre }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    .slice(0, 8)
);

const buscar = (consulta) => `https://www.google.com/search?q=${encodeURIComponent(consulta)}`;

const nombre = computed(() => ccaa.value?.nombre || "España");
const titulo = computed(() => `Acampada libre en ${nombre.value}: normativa, vivac y autocaravanas`);
const descripcion = computed(() => {
  const base = ccaa.value?.resumen || "Normativa de acampada en España.";
  return base.length > 158 ? base.slice(0, 155).trimEnd() + "…" : base;
});

useSeo({
  titulo: titulo.value,
  descripcion: descripcion.value,
  ruta: `/normativa/${clave.value}`,
  datos: [
    migasJsonLd([
      { nombre: "Inicio", ruta: "/" },
      { nombre: "Normativa", ruta: "/normativa" },
      { nombre: nombre.value, ruta: `/normativa/${clave.value}` }
    ]),
    ccaa.value && {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: titulo.value,
      description: descripcion.value,
      inLanguage: "es-ES",
      about: { "@type": "Place", name: nombre.value, address: { "@type": "PostalAddress", addressCountry: "ES" } },
      isPartOf: { "@type": "WebSite", name: SITIO.nombre, url: SITIO.url + "/" },
      publisher: { "@type": "Organization", name: SITIO.nombre },
      mainEntityOfPage: `${SITIO.url}/normativa/${clave.value}`
    },
    ccaa.value && {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: ccaa.value.filas.map(([, pregunta, respuesta]) => ({
        "@type": "Question",
        name: `${pregunta} en ${nombre.value}`,
        acceptedAnswer: { "@type": "Answer", text: respuesta }
      }))
    }
  ].filter(Boolean)
});
</script>

<template>
  <main class="vista vista-texto">
    <div class="contenido">
      <template v-if="ccaa">
        <p class="migas">
          <router-link to="/">Inicio</router-link><span>›</span>
          <router-link to="/normativa">Normativa</router-link><span>›</span>{{ ccaa.nombre }}
        </p>

        <article class="ficha-ccaa">
          <h1 class="titulo-seccion" style="margin-top: 0">
            Acampada libre en {{ ccaa.nombre }}
          </h1>
          <span class="semaforo" :class="ccaa.estado">{{ ETIQUETA[ccaa.estado] }}</span>
          <p style="font-size: 1.02rem; line-height: 1.6; margin-top: 0">{{ ccaa.resumen }}</p>

          <div class="filas-normativa">
            <div v-for="fila in ccaa.filas" :key="fila[1]" class="fila">
              <div class="ico" aria-hidden="true">{{ fila[0] }}</div>
              <div>
                <h2 style="margin: 0 0 3px; font-size: 1rem">{{ fila[1] }}</h2>
                <p>{{ fila[2] }}</p>
              </div>
            </div>
          </div>

          <div v-if="permisos.length" class="bloque-permisos">
            <h2>🎫 Dónde pedir permiso</h2>
            <div class="servicios">
              <a
                v-for="p in permisos"
                :key="p.texto"
                class="servicio"
                style="text-decoration: none"
                :href="buscar(p.busqueda)"
                target="_blank"
                rel="noopener"
              >{{ p.texto }} →</a>
            </div>
          </div>

          <div class="bloque-permisos">
            <p style="margin: 0 0 8px; font-size: 0.92rem">
              <strong>Norma de referencia:</strong> {{ ccaa.norma }}
            </p>
            <a class="accion" style="display: inline-block" :href="buscar(ccaa.norma)" target="_blank" rel="noopener">
              🔎 Comprobar la normativa vigente
            </a>
          </div>
        </article>

        <template v-if="zonas.length">
          <h2 class="titulo-seccion">🏕️ Zonas de acampada oficiales en {{ ccaa.nombre }}</h2>
          <p>
            Estas son zonas donde sí se puede acampar de forma legal y gratuita o muy barata,
            normalmente con permiso previo. Las ubicaciones son aproximadas: confirma siempre con el
            organismo gestor.
          </p>
          <div class="tarjetas-basicas">
            <article v-for="z in zonas" :key="z.id" class="tarjeta tono-mostaza">
              <h3><span class="insignia" aria-hidden="true">🏕️</span>{{ z.nombre }}</h3>
              <p><strong>{{ z.municipio }}</strong> · {{ z.gestor }}</p>
              <p style="margin-top: 6px">{{ z.nota }}</p>
            </article>
          </div>
          <p>
            <router-link to="/">Ver estas zonas en el mapa →</router-link>
          </p>
        </template>

        <div class="bloque-seo">
          <h2>Preguntas frecuentes sobre acampar en {{ ccaa.nombre }}</h2>
          <div class="faq">
            <details v-for="fila in ccaa.filas" :key="'faq' + fila[1]">
              <summary>{{ fila[1] }} en {{ ccaa.nombre }}</summary>
              <p>{{ fila[2] }}</p>
            </details>
          </div>
        </div>

        <h2 class="titulo-seccion">Normativa de otras comunidades</h2>
        <div class="enlaces-zona">
          <router-link v-for="o in otras" :key="o.clave" :to="`/normativa/${o.clave}`">
            {{ o.nombre }}
          </router-link>
          <router-link to="/normativa">Ver todas →</router-link>
        </div>

        <div class="aviso">
          ⚠️ <strong>Aviso:</strong> resumen orientativo con fines informativos, no asesoramiento
          legal. La normativa de {{ ccaa.nombre }} puede haber cambiado y cada espacio natural o
          ayuntamiento puede tener reglas más estrictas. Comprueba siempre antes de salir.
        </div>
      </template>

      <template v-else>
        <h1 class="titulo-seccion">No encontramos esa comunidad</h1>
        <p>Puede que el enlace esté mal escrito.</p>
        <p><router-link to="/normativa">Ver todas las comunidades autónomas →</router-link></p>
      </template>
    </div>
  </main>
</template>

<style scoped>
.bloque-permisos {
  border-top: 2px dashed var(--borde);
  padding-top: 12px;
  margin-top: 14px;
}
.bloque-permisos h2 {
  font-family: var(--fuente-titulo);
  font-size: 1.05rem;
  margin: 0 0 8px;
}
</style>
