<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonDatetime, IonDatetimeButton, IonModal,
} from '@ionic/vue';
import { useApplication, errorMessage, roleLabel } from '../../context';
import type { UserResponse } from '../../../../application/dto/responses/user-responses';
const app = useApplication();
const desde = ref<string | string[] | null>(null);
const hasta = ref<string | string[] | null>(null);
const rows = ref<UserResponse[]>([]); const total = ref(0);
const busy = ref(false); const error = ref(''); const generated = ref(false);
const canRead = computed(() => ['ADMIN', 'REVIEWER'].includes(app.currentSession()?.role || ''));
const day = (value: string | string[] | null) => {
  const text = Array.isArray(value) ? value[0] ?? '' : value ?? '';
  return text.slice(0, 10);
};
const desdeDia = computed(() => day(desde.value));
const hastaDia = computed(() => day(hasta.value));
const boundary = (value: string, end: boolean) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [year, month, date] = value.split('-').map(Number);
  const result = end
    ? new Date(year, month - 1, date, 23, 59, 59, 999)
    : new Date(year, month - 1, date, 0, 0, 0, 0);
  return Number.isNaN(result.getTime()) ? undefined : result.toISOString();
};
const dateFormat = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit', month: '2-digit', year: 'numeric',
});
const formatDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date);
};
async function generate() {
  if (!canRead.value || busy.value) return;
  const from = desdeDia.value; const to = hastaDia.value;
  if (from && to && from > to) {
    error.value = 'La fecha inicial no puede ser posterior a la final.';
    rows.value = []; generated.value = false;
    return;
  }
  busy.value = true; error.value = '';
  try {
    const report = await app.reportUsersByDate({
      createdFrom: from ? boundary(from, false) : undefined,
      createdTo: to ? boundary(to, true) : undefined,
    });
    rows.value = report.rows; total.value = report.total; generated.value = true;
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
        <IonTitle>Usuarios por fecha</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <main class="page-content">
        <p class="eyebrow">REPORTE DE USUARIOS</p>
        <h1>Por fecha.</h1>
        <p v-if="!canRead" class="notice" role="alert">
          Tu rol no permite consultar usuarios. Solicita acceso a un administrador.
        </p>
        <template v-else>
          <section class="panel report-filters">
            <div class="date-field">
              <span>Desde</span>
              <IonDatetimeButton datetime="fecha-desde"/>
            </div>
            <div class="date-field">
              <span>Hasta</span>
              <IonDatetimeButton datetime="fecha-hasta"/>
            </div>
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
              <div><small>Usuarios</small><strong>{{ total }}</strong></div>
            </section>
            <p v-if="!rows.length" class="panel empty">No hay usuarios en ese rango de fechas.</p>
            <div v-else class="report-table-wrap">
              <table class="report-table">
                <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Registro</th></tr></thead>
                <tbody>
                  <tr v-for="user in rows" :key="user.id">
                    <td>{{ user.name }}</td>
                    <td>{{ user.email }}</td>
                    <td>{{ roleLabel[user.role] }}</td>
                    <td>{{ formatDate(user.createdAt) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
          <p v-else class="panel empty">Elige el rango de fechas y pulsa Generar.</p>
        </template>
      </main>
      <IonModal :keep-contents-mounted="true">
        <IonDatetime id="fecha-desde" presentation="date" locale="es-CO" :max="hastaDia || undefined"
          :show-default-buttons="true" done-text="Listo" cancel-text="Cancelar" v-model="desde"/>
      </IonModal>
      <IonModal :keep-contents-mounted="true">
        <IonDatetime id="fecha-hasta" presentation="date" locale="es-CO" :min="desdeDia || undefined"
          :show-default-buttons="true" done-text="Listo" cancel-text="Cancelar" v-model="hasta"/>
      </IonModal>
    </IonContent>
  </IonPage>
</template>
