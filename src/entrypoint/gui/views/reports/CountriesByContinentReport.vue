<script setup lang="ts">
import { ref } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonSelect, IonSelectOption,
} from '@ionic/vue';
import { useApplication, errorMessage } from '../../context';
import { CONTINENTS, type ContinentName } from '../../../../domain/constants/country';
import type { CountryResponse } from '../../../../application/dto/responses/country-responses';
const app = useApplication();
const continent = ref<ContinentName | ''>('');
const rows = ref<CountryResponse[]>([]);
const totalPaises = ref(0); const totalHabitantes = ref(0);
const busy = ref(false); const error = ref(''); const generated = ref(false);
const number = new Intl.NumberFormat('es-CO');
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
          <div v-else class="report-table-wrap">
            <table class="report-table">
              <thead>
                <tr><th>Nombre</th><th>Presidente</th><th class="numeric">Habitantes</th><th>Idioma</th></tr>
              </thead>
              <tbody>
                <tr v-for="country in rows" :key="country.id">
                  <td>{{ country.nombre }}</td>
                  <td>{{ country.presidente || 'Sin registrar' }}</td>
                  <td class="numeric">{{ number.format(country.numHabitantes) }}</td>
                  <td>{{ country.idiomaPpal || 'Sin registrar' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
        <p v-else class="panel empty">Elige un continente y pulsa Generar.</p>
      </main>
    </IonContent>
  </IonPage>
</template>
