import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: { port: 5174, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          ionic: ['@ionic/vue', '@ionic/vue-router'],
          supabase: ['@supabase/supabase-js'],
          vue: ['vue', 'vue-router'],
        },
      },
    },
  },
});
