<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonSelect, IonSelectOption,
} from '@ionic/vue';
import { useApplication, errorMessage, roleLabel, statusLabel } from '../../context';
import { USER_STATUSES, type UserStatus } from '../../../../domain/constants/user';
import type { UserResponse } from '../../../../application/dto/responses/user-responses';
import ReportTable from './ReportTable.vue';
const app = useApplication();
const status = ref<UserStatus | ''>('');
const rows = ref<UserResponse[]>([]); const total = ref(0);
const busy = ref(false); const error = ref(''); const generated = ref(false);
const canRead = computed(() => ['ADMIN', 'REVIEWER'].includes(app.currentSession()?.role || ''));
const headers = ['Nombre', 'Correo', 'Rol', 'Estado'];
const tableRows = computed(() => rows.value.map(user => [
  user.name, user.email, roleLabel[user.role], statusLabel[user.status],
]));
async function generate() {
  if (!canRead.value || busy.value) return;
  busy.value = true; error.value = '';
  try {
    const report = await app.reportUsersByStatus({ status: status.value || undefined });
    rows.value = report.rows; total.value = report.total; generated.value = true;
  } catch (e) {
    rows.value = []; error.value = errorMessage(e); generated.value = false;
  } finally { busy.value = false; }
}
function clear() {
  status.value = ''; rows.value = []; total.value = 0; error.value = ''; generated.value = false;
}
</script>
<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start"><IonBackButton default-href="/reportes" text="Volver"/></IonButtons>
        <IonTitle>Usuarios por estado</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <main class="page-content">
        <p class="eyebrow">REPORTE DE USUARIOS</p>
        <h1>Por estado.</h1>
        <p v-if="!canRead" class="notice" role="alert">
          Tu rol no permite consultar usuarios. Solicita acceso a un administrador.
        </p>
        <template v-else>
          <section class="panel report-filters">
            <IonSelect v-model="status" label="Estado" label-placement="stacked" interface="alert" fill="outline">
              <IonSelectOption value="">Todos los estados</IonSelectOption>
              <IonSelectOption v-for="s in USER_STATUSES" :key="s" :value="s">{{ statusLabel[s] }}</IonSelectOption>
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
              <div><small>Usuarios</small><strong>{{ total }}</strong></div>
            </section>
            <p v-if="!rows.length" class="panel empty">No hay usuarios con ese estado.</p>
            <ReportTable v-else :headers="headers" :rows="tableRows"/>
          </template>
          <p v-else class="panel empty">Elige un estado y pulsa Generar.</p>
        </template>
      </main>
    </IonContent>
  </IonPage>
</template>
