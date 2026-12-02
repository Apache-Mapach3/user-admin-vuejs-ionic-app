<script setup lang="ts">
import { ref, onUnmounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import { House, Users, Globe, ChartColumn, CircleUserRound } from 'lucide-vue-next';
import { useApplication } from './context';
const app = useApplication();
const route = useRoute(); const scope = ref(0);
const role = ref(app.currentSession()?.role ?? '');
function reset() { scope.value++; role.value = app.currentSession()?.role ?? ''; }
window.addEventListener('session-changed', reset);
onUnmounted(() => window.removeEventListener('session-changed', reset));
const publicPage = computed(() => !!route.meta.public);
const canSeeUsers = computed(() => role.value === 'ADMIN' || role.value === 'REVIEWER');
</script>
<template>
  <IonApp>
    <IonRouterOutlet :key="scope" :class="{ 'with-tabs': !publicPage }" />
    <nav v-if="!publicPage" class="tabbar" aria-label="Navegación principal">
      <RouterLink to="/" :aria-current="route.path === '/' ? 'page' : undefined">
        <House :size="22"/><span>Inicio</span>
      </RouterLink>
      <RouterLink v-if="canSeeUsers" to="/usuarios"
        :aria-current="route.path.startsWith('/usuarios') ? 'page' : undefined">
        <Users :size="22"/><span>Usuarios</span>
      </RouterLink>
      <RouterLink to="/paises" :aria-current="route.path.startsWith('/paises') ? 'page' : undefined">
        <Globe :size="22"/><span>Países</span>
      </RouterLink>
      <RouterLink to="/reportes" :aria-current="route.path.startsWith('/reportes') ? 'page' : undefined">
        <ChartColumn :size="22"/><span>Reportes</span>
      </RouterLink>
      <RouterLink to="/cuenta" :aria-current="route.path === '/cuenta' ? 'page' : undefined">
        <CircleUserRound :size="22"/><span>Cuenta</span>
      </RouterLink>
    </nav>
  </IonApp>
</template>
