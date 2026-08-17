<script setup>
import CabeceraSitio from "./componentes/CabeceraSitio.vue";
import PieSitio from "./componentes/PieSitio.vue";
import AvisoActualizacion from "./componentes/AvisoActualizacion.vue";
</script>

<template>
  <a class="salto-contenido" href="#principal">Saltar al contenido</a>
  <CabeceraSitio />

  <router-view id="principal" v-slot="{ Component }">
    <component :is="Component" />
  </router-view>

  <PieSitio />
  <AvisoActualizacion />
</template>
