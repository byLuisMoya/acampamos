<script setup>
import { useHead } from "@unhead/vue";

useHead({
  title: "Página no encontrada | Acampamos",
  meta: [{ name: "robots", content: "noindex, follow" }]
});
</script>

<template>
  <main class="vista vista-texto">
    <div class="contenido" style="text-align: center; padding-top: 60px">
      <p style="font-size: 4rem; margin: 0">🧭</p>
      <h1 class="titulo-seccion">Te has salido del sendero</h1>
      <p class="entradilla" style="margin: 0 auto 24px">
        Esta página no existe. Volvamos al campamento base.
      </p>
      <div class="enlaces-zona" style="justify-content: center">
        <router-link to="/">🗺️ Ir al mapa</router-link>
        <router-link to="/normativa">📜 Ver la normativa</router-link>
        <router-link to="/guia">🎒 Leer la guía</router-link>
      </div>
    </div>
  </main>
</template>
