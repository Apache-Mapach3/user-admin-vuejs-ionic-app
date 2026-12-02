<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonInput,
  IonSelect, IonSelectOption, onIonViewWillEnter, onIonViewWillLeave,
} from '@ionic/vue';
import { useApplication, errorMessage } from '../context';
import {
  CONTINENTS, DEMOCRACY_TYPES, type ContinentName, type DemocracyTypeName,
} from '../../../domain/constants/country';
import {
  CountryName, Continent, DemocracyType, NonNegativeInteger, OptionalText,
} from '../../../domain/valueobjects/country-values';
const app = useApplication(); const route = useRoute(); const router = useRouter();
const editing = computed(() => typeof route.params.id === 'string');
const admin = computed(() => app.currentSession()?.role === 'ADMIN');
const id = ref('');
const nombre = ref(''); const presidente = ref('');
const continente = ref<ContinentName>('América'); const nombreHimno = ref('');
const numHabitantes = ref<string | number>('0'); const numDepartamentos = ref<string | number>('0');
const numMunicipios = ref<string | number>('0');
const idiomaPpal = ref(''); const numUniversidades = ref<string | number>('0');
const tipoDemocracia = ref<DemocracyTypeName>('Presidencialista'); const banderaUrl = ref('');
const busy = ref(false); const loading = ref(false); const error = ref('');
const success = ref(false); const loaded = ref(false);
const errors = ref<Record<string, string>>({});
let revision = 0;
function resetForm() {
  nombre.value = ''; presidente.value = ''; continente.value = 'América';
  nombreHimno.value = ''; numHabitantes.value = '0'; numDepartamentos.value = '0';
  numMunicipios.value = '0'; idiomaPpal.value = ''; numUniversidades.value = '0';
  tipoDemocracia.value = 'Presidencialista'; banderaUrl.value = ''; errors.value = {};
}
async function enter() {
  const current = ++revision;
  id.value = editing.value ? String(route.params.id) : '';
  resetForm();
  error.value = ''; success.value = false; loaded.value = !editing.value; loading.value = editing.value;
  if (!editing.value) return;
  try {
    const country = await app.getCountry({ id: id.value });
    if (current !== revision) return;
    nombre.value = country.nombre; presidente.value = country.presidente;
    continente.value = country.continente; nombreHimno.value = country.nombreHimno;
    numHabitantes.value = String(country.numHabitantes);
    numDepartamentos.value = String(country.numDepartamentos);
    numMunicipios.value = String(country.numMunicipios);
    idiomaPpal.value = country.idiomaPpal; numUniversidades.value = String(country.numUniversidades);
    tipoDemocracia.value = country.tipoDemocracia; banderaUrl.value = country.banderaUrl ?? '';
    loaded.value = true;
  } catch (e) { if (current === revision) error.value = errorMessage(e); }
  finally { if (current === revision) loading.value = false; }
}
onIonViewWillEnter(enter);
onIonViewWillLeave(() => { revision++; });
const toInteger = (value: string | number | null | undefined) => {
  const text = String(value ?? '').trim();
  return text === '' ? Number.NaN : Number(text);
};
function validate() {
  const next: Record<string, string> = {};
  const check = (field: string, rule: () => void) => {
    try { rule(); } catch (e) { next[field] = errorMessage(e); }
  };
  check('nombre', () => { new CountryName(nombre.value); });
  check('presidente', () => { new OptionalText(presidente.value); });
  check('continente', () => { new Continent(continente.value); });
  check('nombreHimno', () => { new OptionalText(nombreHimno.value); });
  check('numHabitantes', () => { new NonNegativeInteger(toInteger(numHabitantes.value)); });
  check('numDepartamentos', () => { new NonNegativeInteger(toInteger(numDepartamentos.value)); });
  check('numMunicipios', () => { new NonNegativeInteger(toInteger(numMunicipios.value)); });
  check('idiomaPpal', () => { new OptionalText(idiomaPpal.value); });
  check('numUniversidades', () => { new NonNegativeInteger(toInteger(numUniversidades.value)); });
  check('tipoDemocracia', () => { new DemocracyType(tipoDemocracia.value); });
  errors.value = next;
  return Object.keys(next).length === 0;
}
async function submit() {
  if (!admin.value || !loaded.value || busy.value) return;
  error.value = '';
  if (!validate()) return;
  busy.value = true;
  try {
    const input = {
      nombre: nombre.value, presidente: presidente.value, continente: continente.value,
      nombreHimno: nombreHimno.value, numHabitantes: toInteger(numHabitantes.value),
      numDepartamentos: toInteger(numDepartamentos.value), numMunicipios: toInteger(numMunicipios.value),
      idiomaPpal: idiomaPpal.value, numUniversidades: toInteger(numUniversidades.value),
      tipoDemocracia: tipoDemocracia.value, banderaUrl: banderaUrl.value,
    };
    if (editing.value) await app.updateCountry({ id: id.value, ...input });
    else await app.createCountry(input);
    success.value = true;
  } catch (e) {
    const message = errorMessage(e);
    error.value = message;
    if (message === 'Ya existe un país con ese nombre.') {
      errors.value = { ...errors.value, nombre: message };
    }
  } finally { busy.value = false; }
}
</script>
<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton default-href="/paises" text="Volver"/>
        </IonButtons>
        <IonTitle>{{ editing ? 'Editar país' : 'Crear país' }}</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <main class="page-content form-content">
        <p class="eyebrow">REGISTRO DE PAÍSES</p>
        <h1>{{ editing ? 'Información del país' : 'Un nuevo país.' }}</h1>
        <section v-if="success" class="panel success" role="status">
          <h2>{{ editing ? 'País actualizado' : 'País creado correctamente' }}</h2>
          <p>Los cambios se guardaron correctamente.</p>
          <button class="button primary" @click="router.push('/paises')">Ver países</button>
        </section>
        <section v-else class="panel">
          <p v-if="error" class="error" role="alert">{{ error }}
            <button v-if="!loaded" class="button secondary" @click="enter">Reintentar</button>
          </p>
          <p v-if="loading" class="empty" role="status">Cargando información…</p>
          <form v-else @submit.prevent="submit">
            <fieldset :disabled="busy || !admin || !loaded">
              <div class="field">
                <IonInput v-model="nombre" label="Nombre del país" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" autocapitalize="words"
                  enterkeyhint="next" required/>
                <p v-if="errors.nombre" class="field-error" role="alert">{{ errors.nombre }}</p>
              </div>
              <div class="field">
                <IonInput v-model="presidente" label="Presidente" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" autocapitalize="words"
                  enterkeyhint="next"/>
                <p v-if="errors.presidente" class="field-error" role="alert">{{ errors.presidente }}</p>
              </div>
              <div class="field">
                <IonSelect v-model="continente" label="Continente" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" interface="alert">
                  <IonSelectOption v-for="c in CONTINENTS" :key="c" :value="c">{{ c }}</IonSelectOption>
                </IonSelect>
                <p v-if="errors.continente" class="field-error" role="alert">{{ errors.continente }}</p>
              </div>
              <div class="field">
                <IonInput v-model="nombreHimno" label="Nombre del himno" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" enterkeyhint="next"/>
                <p v-if="errors.nombreHimno" class="field-error" role="alert">{{ errors.nombreHimno }}</p>
              </div>
              <div class="field">
                <IonInput v-model="numHabitantes" label="Habitantes" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" type="number"
                  inputmode="numeric" :min="0" step="1" enterkeyhint="next"/>
                <p v-if="errors.numHabitantes" class="field-error" role="alert">{{ errors.numHabitantes }}</p>
              </div>
              <div class="field">
                <IonInput v-model="numDepartamentos" label="Departamentos" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" type="number"
                  inputmode="numeric" :min="0" step="1" enterkeyhint="next"/>
                <p v-if="errors.numDepartamentos" class="field-error" role="alert">{{ errors.numDepartamentos }}</p>
              </div>
              <div class="field">
                <IonInput v-model="numMunicipios" label="Municipios" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" type="number"
                  inputmode="numeric" :min="0" step="1" enterkeyhint="next"/>
                <p v-if="errors.numMunicipios" class="field-error" role="alert">{{ errors.numMunicipios }}</p>
              </div>
              <div class="field">
                <IonInput v-model="idiomaPpal" label="Idioma principal" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" autocapitalize="sentences"
                  enterkeyhint="next"/>
                <p v-if="errors.idiomaPpal" class="field-error" role="alert">{{ errors.idiomaPpal }}</p>
              </div>
              <div class="field">
                <IonInput v-model="numUniversidades" label="Universidades" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" type="number"
                  inputmode="numeric" :min="0" step="1" enterkeyhint="next"/>
                <p v-if="errors.numUniversidades" class="field-error" role="alert">{{ errors.numUniversidades }}</p>
              </div>
              <div class="field">
                <IonSelect v-model="tipoDemocracia" label="Tipo de democracia" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" interface="alert">
                  <IonSelectOption v-for="t in DEMOCRACY_TYPES" :key="t" :value="t">{{ t }}</IonSelectOption>
                </IonSelect>
                <p v-if="errors.tipoDemocracia" class="field-error" role="alert">{{ errors.tipoDemocracia }}</p>
              </div>
              <div class="field">
                <IonInput v-model="banderaUrl" label="URL de la bandera" label-placement="stacked"
                  fill="outline" :disabled="busy || !admin || !loaded" type="url" inputmode="url"
                  autocapitalize="off" :spellcheck="false" enterkeyhint="done"/>
                <p class="field-hint">Opcional. Enlace a la imagen de la bandera.</p>
              </div>
              <p v-if="editing" class="field-hint break">Identificador: {{ id }}</p>
              <button v-if="admin" class="button primary full" :disabled="busy || !loaded">
                {{ busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear país' }}
              </button>
            </fieldset>
            <p v-if="editing && !admin" class="notice" role="alert">
              Tu rol permite consultar este país. Solo un administrador puede modificarlo.
            </p>
            <RouterLink to="/paises" class="button secondary full">Cancelar</RouterLink>
          </form>
        </section>
      </main>
    </IonContent>
  </IonPage>
</template>
