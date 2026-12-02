<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent, IonInput } from '@ionic/vue';
import { Hexagon } from 'lucide-vue-next';
import { useApplication, errorMessage } from '../context';
import { ApiError } from '../../../domain/exceptions/errors';
import { UserEmail } from '../../../domain/valueobjects/user-values';
const app = useApplication(); const router = useRouter();
const email = ref(''); const busy = ref(false); const error = ref('');
async function submit() {
  if (busy.value) return;
  busy.value = true; error.value = '';
  try {
    const address = new UserEmail(email.value).value;
    try {
      await app.requestReset({ email: address });
    } catch (e) {
      // Solo el límite de envíos se informa; el resto se mantiene genérico por privacidad.
      if (e instanceof ApiError && e.status === 429) {
        error.value = 'Espera un momento antes de volver a solicitarlo.';
        return;
      }
    }
    await router.replace({ path: '/restablecer-clave', query: { email: address, sent: '1' } });
  } catch (e) { error.value = errorMessage(e); } finally { busy.value = false; }
}
</script>
<template><IonPage><IonContent class="auth-content">
  <main class="auth-card">
    <div class="brand"><Hexagon :size="32"/> Países<span>.</span></div>
    <p class="eyebrow">RECUPERAR ACCESO</p><h1>Te enviamos un código.</h1>
    <p class="muted">Escribe el correo con el que creaste tu cuenta. Si está registrado, recibirás un código
      de verificación.</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <form @submit.prevent="submit">
      <IonInput v-model="email" label="Correo electrónico" label-placement="stacked" fill="outline" type="email"
        inputmode="email" autocomplete="email" autocapitalize="off" :spellcheck="false" enterkeyhint="send"
        required />
      <button class="button primary full" :disabled="busy">{{ busy ? 'Enviando…' : 'Enviar código' }}</button>
    </form>
    <RouterLink to="/login" class="text-link">Volver a iniciar sesión</RouterLink>
    <p class="security">Revisa también la carpeta de spam.</p>
  </main>
</IonContent></IonPage></template>
