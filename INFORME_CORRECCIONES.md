# Informe de correcciones

Aplicado sobre la rama `fase-12-correcciones`, con un commit por tarea.

| Tarea | Estado | Archivos tocados | Notas |
|---|---|---|---|
| T1 · Respaldo de Android | Hecha | `android/app/src/main/AndroidManifest.xml` | `allowBackup` quedó en `false`. |
| T2 · Sesión segura | Hecha | `src/adapters/storage/CapacitorAuthStorage.ts`, `package.json`, `package-lock.json` | Plugin `@aparajita/capacitor-secure-storage` 8.0.1. En web se conserva `Preferences`; la interfaz del adaptador y `SupabaseClient.ts` no cambiaron. |
| T3 · Edge Function | Hecha | `supabase/functions/admin-crear-usuario/index.ts`, `supabase/schema.sql`, `supabase/README.md` | Error interno genérico, CORS con lista blanca y rol/estado por `app_metadata`. Se eliminaron el bucle y el `update` posterior. |
| T4 · Permisos de `anon` | Hecha | `supabase/schema.sql`, `supabase/README.md` | Se quitó el `grant select` sobre `paises` y el privilegio por defecto. Queda la instrucción de revocarlo en bases ya desplegadas. |
| T5 · Búsqueda de usuarios | Hecha | `src/application/services/UserApplicationService.ts`, `src/adapters/supabase/SupabaseUserAdapter.ts` | Búsqueda por UUID, escape de `_` y `\`, y sin filtrado duplicado en listado ni en reporte por fechas. |
| T6 · Aviso de MEMBER | Hecha | `src/entrypoint/gui/views/HomeView.vue` | El aviso ya no promete editar la cuenta. |
| T7 · Guard del router | Hecha | `src/entrypoint/gui/router.ts`, `router-guard.ts`, `router-guard.test.ts` | Función pura `resolveNavigation` con 6 pruebas. |
| T8 · UUID temporal | Hecha | `src/domain/model/User.ts`, `UserGateway.ts`, `SupabaseUserAdapter.ts`, `UserApplicationService.ts`, `reports.test.ts` | Se agregó `NewUser`; el cambio tocó 5 archivos, dentro del límite. |
| T9 · Bundle | Hecha | `vite.config.ts` | Chunks `ionic`, `supabase` y `vue`. |
| T10 · Pruebas | Hecha | `UserApplicationService.test.ts`, `CountryApplicationService.test.ts` | 22 pruebas nuevas con gateways en memoria. |
| T11 · Integración continua | Hecha | `.github/workflows/ci.yml` | Node 22, `npm ci`, pruebas, tipos y compilación. |
| T12 · ESLint | Hecha | `package.json`, `package-lock.json`, `eslint.config.js`, `country-commands.ts` | Script `lint`; se corrigió el alias vacío de `CreateCountryCommand`. Sin Prettier. |
| T13 · Nombre y README | Hecha | `package.json`, `package-lock.json`, `README.md`, `docs/capturas/.gitkeep` | Nombre `user-admin-vuejs-ionic-app` y sección de seguridad. |
| T14 · Edición de países | Hecha, sin cambios | `router.ts`, `CountriesView.vue`, `CountryFormView.vue` (revisados) | Un no administrador ve el enlace como «Consultar», los campos deshabilitados, sin botón de guardar y con el aviso de solo lectura. No se restringió la ruta. |

## Verificación final

| Comando | Resultado |
|---|---|
| `npm test` | 7 archivos, 68 pruebas aprobadas (40 iniciales + 28 nuevas). |
| `npx vue-tsc --noEmit` | Sin errores. |
| `npm run build` | Compilación correcta. |
| `npm run lint` | Sin errores ni advertencias. |

## Tamaño del bundle (T9)

| Momento | Chunk principal | gzip |
|---|---|---|
| Antes | `index-*.js` 1.470,42 kB | 337,87 kB |
| Después | `index-*.js` 39,39 kB | 13,35 kB |

Los vendors quedaron separados: `ionic` 1.123,41 kB (232,55 kB gzip), `supabase` 228,60 kB
(60,23 kB gzip) y `vue` 91,47 kB (35,60 kB gzip). El aviso de Vite por el tamaño del chunk
de Ionic sigue visible; no se ocultó con `chunkSizeWarningLimit`.

## Almacenamiento seguro (T2)

Se instaló `@aparajita/capacitor-secure-storage` 8.0.1, cuya descripción declara
compatibilidad con Capacitor 8 y depende de `@capacitor/core` `^8.0.2`. En Android e iOS
usa el Keystore y el Llavero; en el navegador se mantiene `@capacitor/preferences`.

## Pasos manuales pendientes para el dueño del proyecto

1. Volver a ejecutar `supabase/schema.sql` completo en el SQL Editor de Supabase.
2. Si la base ya tenía el esquema anterior, ejecutar también:
   ```sql
   revoke select on public.paises from anon;
   alter default privileges in schema public revoke select on tables from anon;
   ```
3. Desplegar de nuevo la función: `supabase functions deploy admin-crear-usuario`.
4. Si se usan otros orígenes, definir `ALLOWED_ORIGINS` en los secretos de la función.
5. Ejecutar `npm run cap:sync` y volver a compilar la app Android/iOS para incluir el
   plugin de almacenamiento seguro.
