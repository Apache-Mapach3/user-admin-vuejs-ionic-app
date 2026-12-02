<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, onIonViewWillEnter } from '@ionic/vue';
import { useApplication, errorMessage, roleLabel } from '../context';
const app = useApplication();
const usersTotal = ref<number | null>(null); const countriesTotal = ref<number | null>(null);
const error = ref(''); const busy = ref(false); const loaded = ref(false);
const session = computed(() => app.currentSession());
const canRead = computed(() => ['ADMIN', 'REVIEWER'].includes(session.value?.role || ''));
const canCreate = computed(() => canRead.value);
async function load() {
  error.value = ''; busy.value = true; loaded.value = false;
  if (canRead.value) {
    try { usersTotal.value = (await app.list()).length; }
    catch (e) { usersTotal.value = null; error.value = errorMessage(e); }
  }
  try { countriesTotal.value = (await app.reportCountriesByContinent()).totalPaises; }
  catch { countriesTotal.value = null; }
  loaded.value = true; busy.value = false;
}
onIonViewWillEnter(load);
</script>
<template>
  <IonPage>
    <IonHeader><IonToolbar><IonTitle>Países</IonTitle></IonToolbar></IonHeader>
    <IonContent>
      <main class="page-content">
        <p class="eyebrow">EL MUNDO, EN ORDEN</p>
        <h1>Bienvenido a tu panel.</h1>
        <p class="muted">Tus países siempre a mano.</p>
        <section class="welcome">
          <span class="pill">PAÍSES POR DESCUBRIR</span>
          <h2>Cada país cuenta.</h2>
          <p>Un espacio simple para gestionar usuarios y países, estés donde estés.</p>
          <RouterLink v-if="canRead" to="/usuarios" class="button mint">Explorar usuarios</RouterLink>
          <RouterLink v-else to="/cuenta" class="button mint">Ver mi cuenta</RouterLink>
        </section>
        <div v-if="error" class="error" role="alert">{{ error }}
          <button class="button secondary" @click="load">Reintentar</button>
        </div>
        <section class="stats">
          <article class="panel">
            <small>Tu rol</small>
            <strong>{{ roleLabel[session?.role || ''] }}</strong>
          </article>
          <article v-if="canRead" class="panel">
            <small>Usuarios registrados</small>
            <strong>{{ busy && !loaded ? '…' : usersTotal ?? '—' }}</strong>
          </article>
          <article class="panel">
            <small>Países registrados</small>
            <strong>{{ busy && !loaded ? '…' : countriesTotal ?? '—' }}</strong>
          </article>
        </section>
        <h2>¿Qué quieres hacer hoy?</h2>
        <div class="quick-links">
          <RouterLink to="/paises" class="panel action">
            <strong>Explorar países</strong><span>Nombre, habitantes y democracia →</span>
          </RouterLink>
          <RouterLink v-if="canCreate" to="/usuarios/crear" class="panel action">
            <strong>Crear usuario</strong><span>Registra un nuevo usuario →</span>
          </RouterLink>
          <RouterLink v-if="canRead" to="/usuarios" class="panel action">
            <strong>Conoce a los usuarios</strong><span>Usuarios, roles y estados →</span>
          </RouterLink>
          <RouterLink to="/cuenta" class="panel action">
            <strong>Mi cuenta</strong><span>Tu rol y tu sesión →</span>
          </RouterLink>
        </div>
        <p v-if="!canRead" class="notice">
          Tu rol de miembro no permite consultar el directorio. Puedes actualizar los datos de tu cuenta.
        </p>
      </main>
    </IonContent>
  </IonPage>
</template>
