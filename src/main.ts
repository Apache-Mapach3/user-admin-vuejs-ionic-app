import { createApp } from 'vue';
import { IonicVue } from '@ionic/vue';
import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
import App from './entrypoint/gui/App.vue';
import { createAppRouter } from './entrypoint/gui/router';
import { USE_CASES, LOCATION_PROVIDER, SHAKE_DETECTOR } from './entrypoint/gui/context';
import { onSessionCleared, useCases, locationProvider, shakeDetector } from './bootstrap/container';
import { initializeNative } from './bootstrap/native';
import './entrypoint/gui/styles.css';

async function start() {
  await useCases.restoreSession();
  const router = createAppRouter(useCases);
  const changed = () => window.dispatchEvent(new Event('session-changed'));

  window.addEventListener('session-expired', () => {
    changed();
    void router.replace({ path: '/login', query: { expired: '1' } });
  });

  window.addEventListener('storage', () => {
    void useCases.restoreSession().then(() => {
      changed();
      if (!useCases.currentSession()) void router.replace('/login');
    });
  });

  onSessionCleared(() => {
    if (!useCases.currentSession()) return;
    useCases.clearSession();
    window.dispatchEvent(new Event('session-expired'));
  });

  const app = createApp(App)
    .provide(USE_CASES, useCases)
    .provide(LOCATION_PROVIDER, locationProvider)
    .provide(SHAKE_DETECTOR, shakeDetector)
    .use(IonicVue, { mode: 'md' })
    .use(router);
  await router.isReady();
  app.mount('#app');
  void initializeNative(router);
}

void start();
