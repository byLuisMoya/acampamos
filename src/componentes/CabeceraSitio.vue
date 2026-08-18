<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

/* Instalación como app (PWA): Chrome y Edge avisan con este evento;
   en iOS se instala desde Compartir → Añadir a pantalla de inicio. */
const puedeInstalar = ref(false);
let evento = null;

/* La cabecera cambia de alto según quepan las pestañas en una o dos líneas.
   Publicamos su alto real para que la hoja de la lista, al ampliarse, no
   quede escondida debajo. */
const cabecera = ref(null);
let observador = null;

onMounted(() => {
  observador = new ResizeObserver(([entrada]) => {
    const alto = Math.round(entrada.target.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--alto-cabecera", alto + "px");
  });
  observador.observe(cabecera.value);

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    evento = e;
    puedeInstalar.value = true;
  });
  window.addEventListener("appinstalled", () => {
    puedeInstalar.value = false;
  });
});

onBeforeUnmount(() => observador?.disconnect());

async function instalar() {
  if (!evento) return;
  evento.prompt();
  await evento.userChoice;
  evento = null;
  puedeInstalar.value = false;
}
</script>

<template>
  <header ref="cabecera" class="cabecera">
    <router-link class="marca" to="/">
      <span class="marca-icono" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="34" height="34">
          <path d="M24 6 L42 40 H6 Z" fill="#2E5D3B" />
          <path d="M24 6 L24 40" stroke="#FBF6EC" stroke-width="2.5" />
          <path d="M24 18 L33 40 H15 Z" fill="#E0A32E" />
          <path d="M24 18 L24 40" stroke="#2E5D3B" stroke-width="2" />
        </svg>
      </span>
      <span class="marca-texto">
        <strong>Acampamos</strong>
        <small>Campings y acampada libre en España</small>
      </span>
    </router-link>

    <nav class="pestanas" aria-label="Secciones principales">
      <router-link class="pestana" to="/" active-class="" exact-active-class="activa">🗺️ Mapa</router-link>
      <router-link class="pestana" to="/normativa" active-class="activa">📜 Normativa</router-link>
      <router-link class="pestana" to="/guia" active-class="activa">🎒 Guía</router-link>
      <button v-if="puedeInstalar" class="instalar" title="Instalar Acampamos en tu móvil" @click="instalar">
        ⬇️<span> Instalar</span>
      </button>
    </nav>
  </header>
</template>
