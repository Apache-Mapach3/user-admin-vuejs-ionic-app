<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonInput,
} from '@ionic/vue';
import { useApplication, errorMessage } from '../../context';
import type { CountryResponse } from '../../../../application/dto/responses/country-responses';
import ReportTable from './ReportTable.vue';
const app = useApplication();
const min = ref<string | number>(''); const max = ref<string | number>('');
const rows = ref<CountryResponse[]>([]);
const total = ref(0); const promedio = ref(0);
const busy = ref(false); const error = ref(''); const generated = ref(false);
const number = new Intl.NumberFormat('es-CO');
const decimal = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
const headers = ['Nombre', 'Continente', 'Habitantes', 'Universidades'];
const numeric = [false, false, true, true];
const tableRows = computed(() => rows.value.map(country => [
  country.nombre,
  country.continente,
  number.format(country.numHabitantes),
  number.format(country.numUniversidades),
]));
const toNumber = (value: string | number) => {
  const text = String(value ?? '').trim();
  if (text === '') return undefined;
  return Number(text);
};
async function generate() {
  if (busy.value) return;
  const from = toNumber(min.value); const to = toNumber(max.value);
  if (from !== undefined && to !== undefined && !Number.isNaN(from) && !Number.isNaN(to) && from > to) {
    error.value = 'El mínimo de habitantes no puede ser mayor que el máximo.';
    rows.value = []; generated.value = false;
    return;
  }
  busy.value = true; error.value = '';
  try {
    const report = await app.reportCountriesByPopulation({
      minHabitantes: from, maxHabitantes: to,
    });
    rows.value = report.rows;
    total.value = report.total;
    promedio.value = report.promedioUniversidades;
    generated.value = true;
  } catch (e) {
    rows.value = []; error.value = errorMessage(e); generated.value = false;
  } finally { busy.value = false; }
}
function clear() {
  min.value = ''; max.value = ''; rows.value = []; total.value = 0; promedio.value = 0;
  error.value = ''; generated.value = false;
}
</script>
<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start"><IonBackButton default-href="/reportes" text="Volver"/></IonButtons>
        <IonTitle>Países por habitantes</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <main class="page-content">
        <p class="eyebrow">REPORTE DE PAÍSES</p>
        <h1>Por habitantes.</h1>
        <section class="panel report-filters">
          <IonInput v-model="min" label="Habitantes mínimo" label-placement="stacked" fill="outline"
            type="number" inputmode="numeric" :min="0" step="1" placeholder="Sin límite"/>
          <IonInput v-model="max" label="Habitantes máximo" label-placement="stacked" fill="outline"
            type="number" inputmode="numeric" :min="0" step="1" placeholder="Sin límite"/>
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
            <div><small>Países</small><strong>{{ total }}</strong></div>
            <div><small>Promedio de universidades</small><strong>{{ decimal.format(promedio) }}</strong></div>
          </section>
          <p v-if="!rows.length" class="panel empty">No hay países en ese rango de habitantes.</p>
          <ReportTable v-else :headers="headers" :rows="tableRows" :numeric="numeric"/>
        </template>
        <p v-else class="panel empty">Define el rango de habitantes y pulsa Generar.</p>
      </main>
    </IonContent>
  </IonPage>
</template>
