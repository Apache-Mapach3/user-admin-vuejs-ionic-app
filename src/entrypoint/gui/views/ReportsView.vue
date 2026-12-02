<script setup lang="ts">
import { computed } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/vue';
import { useApplication } from '../context';
const app = useApplication();
const canSeeUsers = computed(() => ['ADMIN', 'REVIEWER'].includes(app.currentSession()?.role || ''));
const countryReports = [
  {
    to: '/reportes/paises/continente',
    title: 'Países por continente',
    detail: 'Elige un continente y consulta presidente, habitantes e idioma.',
  },
  {
    to: '/reportes/paises/habitantes',
    title: 'Países por habitantes',
    detail: 'Define un rango de población y revisa el promedio de universidades.',
  },
];
const userReports = [
  {
    to: '/reportes/usuarios/estado',
    title: 'Usuarios por estado',
    detail: 'Consulta las cuentas activas, pendientes, inactivas o bloqueadas.',
  },
  {
    to: '/reportes/usuarios/fecha',
    title: 'Usuarios por fecha',
    detail: 'Filtra los registros creados entre dos fechas.',
  },
];
</script>
<template>
  <IonPage>
    <IonHeader><IonToolbar><IonTitle>Reportes</IonTitle></IonToolbar></IonHeader>
    <IonContent>
      <main class="page-content">
        <p class="eyebrow">RESÚMENES DEL REGISTRO</p>
        <h1>Reportes.</h1>
        <p class="muted">Filtra la información y genera el reporte que necesites.</p>
        <h2>Países</h2>
        <div class="quick-links">
          <RouterLink v-for="report in countryReports" :key="report.to" :to="report.to" class="panel action">
            <strong>{{ report.title }}</strong><span>{{ report.detail }}</span>
          </RouterLink>
        </div>
        <template v-if="canSeeUsers">
          <h2>Usuarios</h2>
          <div class="quick-links">
            <RouterLink v-for="report in userReports" :key="report.to" :to="report.to" class="panel action">
              <strong>{{ report.title }}</strong><span>{{ report.detail }}</span>
            </RouterLink>
          </div>
        </template>
        <p v-else class="notice">
          Los reportes de usuarios están disponibles para administradores y revisores.
        </p>
      </main>
    </IonContent>
  </IonPage>
</template>
