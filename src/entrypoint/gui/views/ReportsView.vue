<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/vue';
</script>
<template>
  <IonPage>
    <IonHeader><IonToolbar><IonTitle>Reportes</IonTitle></IonToolbar></IonHeader>
    <IonContent>
      <main class="page-content">
        <p class="eyebrow">RESÚMENES DEL REGISTRO</p>
        <h1>Reportes.</h1>
        <section class="panel empty">
          <h2>Próximamente</h2>
          <p>Muy pronto podrás consultar los resúmenes de usuarios y de países desde aquí.</p>
          <RouterLink to="/" class="button secondary">Volver al inicio</RouterLink>
        </section>
      </main>
    </IonContent>
  </IonPage>
</template>
