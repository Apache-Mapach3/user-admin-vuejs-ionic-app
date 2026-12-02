<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonPage, IonContent, IonInput, IonInputPasswordToggle } from '@ionic/vue';
import { Hexagon } from 'lucide-vue-next';
import { useApplication, errorMessage } from '../context';
import { UserEmail, UserPassword } from '../../../domain/valueobjects/user-values';
const app = useApplication(); const route = useRoute(); const router = useRouter();
const sent = route.query.sent === '1';
const email = ref(typeof route.query.email === 'string' ? route.query.email : '');
const code = ref(''); const password = ref(''); const confirmPassword = ref('');
const busy = ref(false); const error = ref('');
function onCodeInput(event: CustomEvent) {
  const value = (event.detail as { value?: string | null }).value ?? '';
  const clean = value.replace(/\D/g, '').slice(0, 10);
  code.value = clean;
  const input = event.target as { value?: string | null };
  if (input.value !== clean) input.value = clean;
}
async function submit() {
  if (busy.value) return;
  busy.value = true; error.value = '';
  try {
    const address = new UserEmail(email.value).value;
    if (!/^\d{6,10}$/.test(code.value)) throw new Error('Ingresa el código de 6 a 10 dígitos.');
    if (password.value !== confirmPassword.value) throw new Error('Las contraseñas no coinciden.');
    const newPassword = new UserPassword(password.value).value;
    await app.confirmReset({ email: address, code: code.value, newPassword });
    app.logout();
    await router.replace({ path: '/login', query: { reset: '1' } });
  } catch (e) { error.value = errorMessage(e); } finally { busy.value = false; }
}
</script>
<template><IonPage><IonContent class="auth-content">
  <main class="auth-card">
    <div class="brand"><Hexagon :size="32"/> Países<span>.</span></div>
    <p class="eyebrow">NUEVA CONTRASEÑA</p><h1>Restablece tu clave.</h1>
    <p v-if="sent" class="notice" role="status">Si el correo está registrado, recibirás un código.</p>
    <p class="muted">Escribe el código de verificación que llegó a tu correo y elige una contraseña nueva.</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <form @submit.prevent="submit">
      <IonInput v-model="email" label="Correo electrónico" label-placement="stacked" fill="outline" type="email"
        inputmode="email" autocomplete="email" autocapitalize="off" :spellcheck="false" enterkeyhint="next"
        required />
      <IonInput :value="code" label="Código de verificación" label-placement="stacked" fill="outline" type="text"
        inputmode="numeric" autocomplete="one-time-code" :maxlength="10" enterkeyhint="next"
        @ionInput="onCodeInput" required />
      <IonInput v-model="password" label="Nueva contraseña" label-placement="stacked" fill="outline"
        type="password" autocomplete="new-password" :minlength="8" enterkeyhint="next" required>
        <IonInputPasswordToggle slot="end"/>
      </IonInput>
      <IonInput v-model="confirmPassword" label="Confirmar contraseña" label-placement="stacked" fill="outline"
        type="password" autocomplete="new-password" :minlength="8" enterkeyhint="go" required>
        <IonInputPasswordToggle slot="end"/>
      </IonInput>
      <p class="field-hint">Usa al menos 8 caracteres.</p>
      <button class="button primary full" :disabled="busy">{{ busy ? 'Guardando…' : 'Cambiar contraseña' }}</button>
    </form>
    <RouterLink :to="{ path: '/recuperar-clave', query: { email } }" class="text-link">Solicitar otro
      código</RouterLink>
    <RouterLink to="/login" class="text-link">Volver a iniciar sesión</RouterLink>
    <p class="security">El código vence después de un tiempo; si expira, solicita uno nuevo.</p>
  </main>
</IonContent></IonPage></template>
