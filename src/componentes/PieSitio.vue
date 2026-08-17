<script setup>
import { useCatalogo } from "../composables/useCatalogo.js";

const { meta } = useCatalogo();

const fecha = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
};
</script>

<template>
  <footer class="pie">
    <span>
      🗺️ Datos de campings:
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
        © colaboradores de OpenStreetMap</a> (ODbL)
      <template v-if="meta.generado"> · actualizados el {{ fecha(meta.generado) }}</template>
    </span>
    <span>
      <router-link to="/normativa">Normativa</router-link> ·
      <router-link to="/guia">Guía</router-link> ·
      la normativa mostrada es orientativa
    </span>
  </footer>
</template>
