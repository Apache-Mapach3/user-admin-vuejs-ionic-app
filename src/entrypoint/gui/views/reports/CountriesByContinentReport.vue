<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonSelect, IonSelectOption,
} from '@ionic/vue';
import { useApplication, errorMessage } from '../../context';
import { CONTINENTS, type ContinentName } from '../../../../domain/constants/country';
import type { CountryResponse } from '../../../../application/dto/responses/country-responses';
import ReportTable from './ReportTable.vue';
const app = useApplication();
const continent = ref<ContinentName | ''>('');
const rows = ref<CountryResponse[]>([]);
const totalPaises = ref(0); const totalHabitantes = ref(0);
const busy = ref(false); const error = ref(''); const generated = ref(false);
const number = new Intl.NumberFormat('es-CO');
const headers = ['Nombre', 'Presidente', 'Habitantes', 'Idioma'];
const numeric = [false, false, true, false];
const tableRows = computed(() => rows.value.map(country => [
  country.nombre,
  country.presidente || 'Sin registrar',
  number.format(country.numHabitantes),
  country.idiomaPpal || 'Sin registrar',
]));
async function generate() {
  if (busy.value) return;
  busy.value = true; error.value = '';
  try {
    const report = await app.reportCountriesByContinent({
      continente: continent.value || undefined,
    });
    rows.value = report.rows;
    totalPaises.value = report.totalPaises;
    totalHabitantes.value = report.totalHabitantes;
    generated.value = true;
  } catch (e) {
    rows.value = []; error.value = errorMessage(e); generated.value = false;
  } finally { busy.value = false; }
}
function clear() {
  continent.value = ''; rows.value = []; totalPaises.value = 0; totalHabitantes.value = 0;
  error.value = ''; generated.value = false;
}
</script>
<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start"><IonBackButton default-href="/reportes" text="Volver"/></IonButtons>
        <IonTitle>Países por continente</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <main class="page-content">
        <p class="eyebrow">REPORTE DE PAÍSES</p>
        <h1>Por continente.</h1>
        <section class="panel report-filters">
          <IonSelect v-model="continent" label="Continente" label-placement="stacked"
            interface="alert" fill="outline">
            <IonSelectOption value="">Todos los continentes</IonSelectOption>
            <IonSelectOption v-for="c in CONTINENTS" :key="c" :value="c">{{ c }}</IonSelectOption>
          </IonSelect>
          <div class="report-actions">
            <button class="button primary" :disabled="busy" @click="generate">
              {{ busy ? 'Generando…' : 'Generar' }}
            </button>
            <button class="button secondary" :disabled="busy" @click="clear">Limpiar filtros</button>
          </div>
        </section>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-if="busy" class="empty" role="status">Generando reporte…</p>
        <template v-else-if="generated">
          <section class="panel report-totals">
            <div><small>Países</small><strong>{{ totalPaises }}</strong></div>
            <div><small>Habitantes</small><strong>{{ number.format(totalHabitantes) }}</strong></div>
          </section>
          <p v-if="!rows.length" class="panel empty">No hay países con ese filtro.</p>
          <ReportTable v-else :headers="headers" :rows="tableRows" :numeric="numeric"/>
        </template>
        <p v-else class="panel empty">Elige un continente y pulsa Generar.</p>
      </main>
    </IonContent>
  </IonPage>
</template>
