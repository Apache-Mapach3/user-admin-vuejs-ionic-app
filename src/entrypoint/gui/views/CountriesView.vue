<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonSelect, IonSelectOption,
  IonRefresher, IonRefresherContent, IonAlert, IonToggle, IonToast, onIonViewWillEnter, onIonViewWillLeave,
} from '@ionic/vue';
import { useApplication, useLocation, useShakeDetector, errorMessage } from '../context';
import type { CountryResponse } from '../../../application/dto/responses/country-responses';
import { CONTINENTS, type ContinentName } from '../../../domain/constants/country';
import { distanciaKm } from '../../../domain/services/geo';
const app = useApplication();
const location = useLocation();
const shake = useShakeDetector();
const countries = ref<CountryResponse[]>([]); const search = ref('');
const continent = ref<ContinentName | ''>('');
const busy = ref(false); const deleting = ref(false); const error = ref(''); const success = ref('');
const selected = ref<CountryResponse | null>(null);
const nearby = ref(false); const locating = ref(false);
const shakeEnabled = ref(false); const shakeSupported = ref(shake.isSupported()); const toast = ref(false);
const origin = ref<{ latitud: number; longitud: number } | null>(null);
const admin = computed(() => app.currentSession()?.role === 'ADMIN');
const number = new Intl.NumberFormat('es-CO');
const distanceFormat = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
type CountryWithDistance = CountryResponse & { distancia?: number };
const displayed = computed<CountryWithDistance[]>(() => {
  if (!nearby.value || !origin.value) return countries.value;
  const point = origin.value;
  return countries.value
    .map(country => ({
      ...country,
      distancia: country.latitud !== undefined && country.longitud !== undefined
        ? distanciaKm(point, { latitud: country.latitud, longitud: country.longitud })
        : undefined,
    }))
    .sort((a, b) => {
      if (a.distancia === undefined && b.distancia === undefined) return 0;
      if (a.distancia === undefined) return 1;
      if (b.distancia === undefined) return -1;
      return a.distancia - b.distancia;
    });
});
let timer: number | undefined;
let revision = 0;
async function load(event?: CustomEvent) {
  const current = ++revision;
  error.value = '';
  busy.value = true;
  try {
    const data = await app.listCountries({
      search: search.value.trim() || undefined,
      continente: continent.value || undefined,
    });
    if (current === revision) countries.value = data;
  } catch (e) {
    if (current === revision) { countries.value = []; error.value = errorMessage(e); }
  } finally {
    if (current === revision) busy.value = false;
    await event?.detail.complete();
  }
}
function schedule() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { void load(); }, 300);
}
watch(search, schedule);
watch(continent, () => { window.clearTimeout(timer); void load(); });
onUnmounted(() => { window.clearTimeout(timer); void shake.stop(); });
onIonViewWillEnter(() => { selected.value = null; success.value = ''; void load(); });
onIonViewWillLeave(() => { shakeEnabled.value = false; void shake.stop(); });
async function toggleShake() {
  if (!shakeEnabled.value) { await shake.stop(); return; }
  try {
    await shake.start(() => {
      search.value = '';
      continent.value = '';
      toast.value = true;
      void load();
    });
  } catch (e) {
    shakeEnabled.value = false;
    error.value = errorMessage(e);
  }
}
async function toggleNearby() {
  if (!nearby.value) { origin.value = null; return; }
  locating.value = true;
  error.value = '';
  try {
    origin.value = await location.getCurrentPosition();
  } catch (e) {
    nearby.value = false;
    origin.value = null;
    error.value = errorMessage(e);
  } finally {
    locating.value = false;
  }
}
async function remove() {
  if (!selected.value || deleting.value) return;
  deleting.value = true; error.value = '';
  try {
    await app.deleteCountry({ id: selected.value.id });
    success.value = 'País eliminado correctamente.';
    await load();
  } catch (e) { error.value = errorMessage(e); } finally { deleting.value = false; selected.value = null; }
}
const deleteButtons = [
  { text: 'Cancelar', role: 'cancel' },
  { text: 'Eliminar país', role: 'destructive', handler: () => { void remove(); } },
];
</script>
<template>
  <IonPage>
    <IonHeader><IonToolbar><IonTitle>Países</IonTitle></IonToolbar></IonHeader>
    <IonContent>
      <IonRefresher slot="fixed" @ionRefresh="load">
        <IonRefresherContent pulling-text="Desliza para actualizar" refreshing-text="Actualizando…"/>
      </IonRefresher>
      <main class="page-content">
        <div class="heading-row">
          <div><p class="eyebrow">EL MUNDO, EN ORDEN</p><h1>Países.</h1></div>
          <RouterLink v-if="admin" to="/paises/crear" class="button primary">Crear país</RouterLink>
        </div>
        <section class="panel filters">
          <IonSearchbar v-model="search" aria-label="Buscar países" placeholder="Nombre, presidente o idioma"
            :debounce="0"/>
          <IonSelect v-model="continent" label="Filtrar por continente" label-placement="stacked"
            interface="alert" fill="outline">
            <IonSelectOption value="">Todos los continentes</IonSelectOption>
            <IonSelectOption v-for="c in CONTINENTS" :key="c" :value="c">{{ c }}</IonSelectOption>
          </IonSelect>
          <button class="button secondary" :disabled="busy" @click="load()">Actualizar</button>
          <div class="sensor-control">
            <IonToggle v-model="nearby" :disabled="locating" aria-label="Ordenar países por cercanía"
              @ionChange="toggleNearby">Ordenar por cercanía</IonToggle>
          </div>
          <div class="sensor-control">
            <IonToggle v-model="shakeEnabled" :disabled="!shakeSupported"
              aria-label="Actualizar la lista al agitar el dispositivo"
              @ionChange="toggleShake">Agitar para actualizar</IonToggle>
          </div>
        </section>
        <p v-if="!shakeSupported" class="field-hint" role="status">
          El acelerómetro no está disponible en este dispositivo.
        </p>
        <p v-if="locating" class="empty" role="status">Obteniendo tu ubicación…</p>
        <p v-if="error" class="error" role="alert">{{ error }}
          <button class="button secondary" @click="load()">Reintentar</button>
        </p>
        <p v-if="success" class="success" role="status">{{ success }}</p>
        <p v-if="busy" class="empty" role="status">Cargando países…</p>
        <section v-else-if="!countries.length" class="panel empty">
          <h2>{{ error ? 'No se pudo cargar la lista' : 'No hay países para mostrar' }}</h2>
          <p>{{ search || continent ? 'Prueba con otros filtros.' : 'Crea un país para comenzar.' }}</p>
        </section>
        <template v-else>
          <p class="muted">{{ displayed.length }} países en el registro</p>
          <div class="country-grid">
            <article v-for="country in displayed" :key="country.id" class="panel country-card">
              <div class="country-heading">
                <h2>{{ country.nombre }}</h2>
                <span class="pill">{{ country.continente }}</span>
              </div>
              <dl class="country-facts">
                <div>
                  <dt>Presidente</dt>
                  <dd>{{ country.presidente || 'Sin registrar' }}</dd>
                </div>
                <div>
                  <dt>Habitantes</dt>
                  <dd>{{ number.format(country.numHabitantes) }}</dd>
                </div>
                <div v-if="country.distancia !== undefined">
                  <dt>Distancia</dt>
                  <dd>a {{ distanceFormat.format(country.distancia) }} km</dd>
                </div>
              </dl>
              <div class="card-actions">
                <RouterLink :to="`/paises/${encodeURIComponent(country.id)}/editar`" class="button secondary"
                  :aria-label="`${admin ? 'Editar' : 'Ver'} ${country.nombre}`">
                  {{ admin ? 'Editar' : 'Consultar' }}
                </RouterLink>
                <button v-if="admin" class="button danger-outline" :disabled="deleting"
                  :aria-label="`Eliminar ${country.nombre}`" @click="selected = country">Eliminar</button>
              </div>
            </article>
          </div>
        </template>
        <IonAlert :is-open="!!selected" :header="`¿Eliminar ${selected?.nombre}?`"
          message="Esta acción elimina el país del registro y no se puede deshacer."
          :buttons="deleteButtons" @didDismiss="selected = null"/>
        <IonToast :is-open="toast" message="Lista actualizada al agitar el dispositivo."
          :duration="2000" position="bottom" @didDismiss="toast = false"/>
      </main>
    </IonContent>
  </IonPage>
</template>
