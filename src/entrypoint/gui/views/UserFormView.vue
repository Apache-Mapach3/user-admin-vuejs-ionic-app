<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonInput,
  IonInputPasswordToggle, IonSelect, IonSelectOption, onIonViewWillEnter, onIonViewWillLeave,
} from '@ionic/vue';
import { useApplication, errorMessage, roleLabel, statusLabel } from '../context';
import { USER_ROLES, USER_STATUSES, type UserRole, type UserStatus } from '../../../domain/constants/user';
const app = useApplication(); const route = useRoute(); const router = useRouter();
const register = computed(() => !!route.meta.register);
const editing = computed(() => typeof route.params.id === 'string');
const sessionRole = computed(() => app.currentSession()?.role);
const admin = computed(() => sessionRole.value === 'ADMIN');
const canCreate = computed(() => admin.value || sessionRole.value === 'REVIEWER');
const canEdit = computed(() => register.value || (editing.value ? admin.value : canCreate.value));
const showRole = computed(() => !register.value && (editing.value || admin.value));
const showStatus = computed(() => !register.value && (editing.value || admin.value));
const id = ref(''); const name = ref(''); const email = ref(''); const password = ref('');
const confirmPassword = ref(''); const role = ref<UserRole>('MEMBER'); const status = ref<UserStatus>('PENDING');
const createdActive = computed(() => admin.value && status.value === 'ACTIVE');
const busy = ref(false); const loading = ref(false); const error = ref('');
const success = ref(false); const loaded = ref(false);
let revision = 0;
async function enter() {
  const current = ++revision;
  id.value = editing.value ? String(route.params.id) : '';
  name.value = ''; email.value = ''; password.value = ''; confirmPassword.value = '';
  role.value = 'MEMBER'; status.value = 'PENDING';
  error.value = ''; success.value = false; loaded.value = !editing.value; loading.value = editing.value;
  if (!editing.value) return;
  try {
    const user = await app.get({ id: id.value });
    if (current !== revision) return;
    name.value = user.name; email.value = user.email; role.value = user.role; status.value = user.status;
    loaded.value = true;
  } catch (e) { if (current === revision) error.value = errorMessage(e); }
  finally { if (current === revision) loading.value = false; }
}
onIonViewWillEnter(enter);
onIonViewWillLeave(() => { revision++; password.value = ''; confirmPassword.value = ''; });
async function submit() {
  if (!canEdit.value || !loaded.value || busy.value) return;
  busy.value = true; error.value = '';
  try {
    if (register.value) {
      if (password.value !== confirmPassword.value) throw new Error('Las contraseñas no coinciden.');
      await app.register({ name: name.value, email: email.value, password: password.value });
      password.value = ''; confirmPassword.value = '';
      await router.replace({ path: '/login', query: { registered: '1' } });
      return;
    }
    if (editing.value) {
      await app.update({
        id: id.value, name: name.value, email: email.value, role: role.value, status: status.value,
      });
    } else {
      await app.create({
        name: name.value, email: email.value, password: password.value,
        role: role.value, status: status.value,
      });
    }
    password.value = ''; success.value = true;
  } catch (e) { error.value = errorMessage(e); } finally { busy.value = false; }
}
</script>
<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton :default-href="register ? '/login' : '/usuarios'" text="Volver"/>
        </IonButtons>
        <IonTitle>{{ editing ? 'Editar usuario' : register ? 'Crear cuenta' : 'Crear usuario' }}</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <main class="page-content form-content">
        <p class="eyebrow">{{ register ? 'EMPIEZA AQUÍ' : 'GESTIÓN DE USUARIOS' }}</p>
        <h1>{{ editing ? 'Información del usuario' : register ? 'Crea tu cuenta.' : 'Un nuevo usuario.' }}</h1>
        <section v-if="success" class="panel success" role="status">
          <h2>{{ editing ? 'Usuario actualizado' : 'Usuario creado correctamente' }}</h2>
          <p v-if="editing">Los cambios se guardaron correctamente.</p>
          <p v-else-if="createdActive">La cuenta quedó activa y ya puede iniciar sesión.</p>
          <p v-else>
            La cuenta quedó pendiente de activación. Un administrador debe activarla antes de que pueda ingresar.
          </p>
          <button class="button primary" @click="router.push('/usuarios')">Ver usuarios</button>
        </section>
        <section v-else class="panel">
          <p v-if="error" class="error" role="alert">{{ error }}
            <button v-if="!loaded" class="button secondary" @click="enter">Reintentar</button>
          </p>
          <p v-if="loading" class="empty" role="status">Cargando información…</p>
          <form v-else @submit.prevent="submit">
            <fieldset :disabled="busy || !canEdit || !loaded">
              <IonInput v-model="name" label="Nombre completo" label-placement="stacked" fill="outline"
                autocomplete="name" autocapitalize="words" enterkeyhint="next" :minlength="3"
                :disabled="busy || !canEdit || !loaded" required/>
              <IonInput v-model="email" label="Correo electrónico" label-placement="stacked" fill="outline"
                type="email" inputmode="email" autocomplete="email" autocapitalize="off" :spellcheck="false"
                enterkeyhint="next" :readonly="editing" :disabled="busy || !canEdit || !loaded" required/>
              <p v-if="editing" class="field-hint">El correo no se puede modificar.</p>
              <IonInput v-if="register || (!editing && canCreate)" v-model="password" label="Contraseña"
                label-placement="stacked" fill="outline" type="password" autocomplete="new-password"
                :minlength="8" enterkeyhint="next" :disabled="busy || !loaded" required>
                <IonInputPasswordToggle slot="end"/>
              </IonInput>
              <IonInput v-if="register" v-model="confirmPassword" label="Confirmar contraseña"
                label-placement="stacked" fill="outline" type="password" autocomplete="new-password"
                :minlength="8" enterkeyhint="go" :disabled="busy || !loaded" required>
                <IonInputPasswordToggle slot="end"/>
              </IonInput>
              <p v-if="register || (!editing && canCreate)" class="field-hint">Usa al menos 8 caracteres.</p>
              <IonSelect v-if="showRole" v-model="role" label="Rol de acceso" label-placement="stacked"
                fill="outline" interface="alert" :disabled="busy || !canEdit || !loaded">
                <IonSelectOption v-for="r in USER_ROLES" :key="r" :value="r">{{ roleLabel[r] }}</IonSelectOption>
              </IonSelect>
              <IonSelect v-if="showStatus" v-model="status" label="Estado" label-placement="stacked"
                fill="outline" interface="alert" :disabled="busy || !canEdit || !loaded">
                <IonSelectOption v-for="s in USER_STATUSES" :key="s" :value="s">{{ statusLabel[s] }}</IonSelectOption>
              </IonSelect>
              <p v-if="!editing && !admin && !register" class="notice" role="status">
                El nuevo usuario quedará como Miembro y pendiente de activación.
              </p>
              <p v-if="editing" class="field-hint break">Identificador: {{ id }}</p>
              <button v-if="canEdit" class="button primary full" :disabled="busy || !loaded">
                {{ busy ? 'Guardando…' : editing ? 'Guardar cambios' : register ? 'Crear cuenta' : 'Crear usuario' }}
              </button>
            </fieldset>
            <p v-if="editing && !canEdit" class="notice" role="alert">
              Tu rol permite consultar este usuario. Solo un administrador puede modificarlo.
            </p>
            <RouterLink :to="register ? '/login' : '/usuarios'" class="button secondary full">Cancelar</RouterLink>
          </form>
        </section>
        <p v-if="!editing && !success && !register" class="muted">El correo no se podrá cambiar después.</p>
      </main>
    </IonContent>
  </IonPage>
</template>
