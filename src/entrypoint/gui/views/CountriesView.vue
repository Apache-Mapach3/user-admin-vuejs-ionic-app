<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonSelect, IonSelectOption,
  IonRefresher, IonRefresherContent, IonAlert, onIonViewWillEnter,
} from '@ionic/vue';
import { useApplication, errorMessage } from '../context';
import type { CountryResponse } from '../../../application/dto/responses/country-responses';
import { CONTINENTS, type ContinentName } from '../../../domain/constants/country';
const app = useApplication();
const countries = ref<CountryResponse[]>([]); const search = ref('');
const continent = ref<ContinentName | ''>('');
const busy = ref(false); const deleting = ref(false); const error = ref(''); const success = ref('');
const selected = ref<CountryResponse | null>(null);
const admin = computed(() => app.currentSession()?.role === 'ADMIN');
const number = new Intl.NumberFormat('es-CO');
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
onUnmounted(() => window.clearTimeout(timer));
onIonViewWillEnter(() => { selected.value = null; success.value = ''; void load(); });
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
        </section>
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
          <p class="muted">{{ countries.length }} países en el registro</p>
          <div class="country-grid">
            <article v-for="country in countries" :key="country.id" class="panel country-card">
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
      </main>
    </IonContent>
  </IonPage>
</template>
