<script setup lang="ts">
import { ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonInput,
} from '@ionic/vue';
import { useApplication, errorMessage } from '../../context';
import type { CountryResponse } from '../../../../application/dto/responses/country-responses';
const app = useApplication();
const min = ref<string | number>(''); const max = ref<string | number>('');
const rows = ref<CountryResponse[]>([]);
const total = ref(0); const promedio = ref(0);
const busy = ref(false); const error = ref(''); const generated = ref(false);
const number = new Intl.NumberFormat('es-CO');
const decimal = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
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
          <div v-else class="report-table-wrap">
            <table class="report-table">
              <thead>
                <tr>
                  <th>Nombre</th><th>Continente</th>
                  <th class="numeric">Habitantes</th><th class="numeric">Universidades</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="country in rows" :key="country.id">
                  <td>{{ country.nombre }}</td>
                  <td>{{ country.continente }}</td>
                  <td class="numeric">{{ number.format(country.numHabitantes) }}</td>
                  <td class="numeric">{{ number.format(country.numUniversidades) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
        <p v-else class="panel empty">Define el rango de habitantes y pulsa Generar.</p>
      </main>
    </IonContent>
  </IonPage>
</template>
