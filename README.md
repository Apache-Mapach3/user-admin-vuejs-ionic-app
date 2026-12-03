# Países

Aplicación móvil para consultar y administrar países y usuarios. El proyecto usa
Ionic, Vue y Capacitor, y está organizado con una arquitectura hexagonal para
separar las reglas de negocio de la interfaz y de los servicios externos.

## Requerimientos del curso

- [ ] Base de datos relacional alojada en internet.
- [ ] CRUD de la tabla `usuarios`.
- [ ] CRUD de la tabla `paises`.
- [ ] Dos reportes parametrizados, uno por cada tabla.
- [ ] Inicio de sesión.
- [ ] Recordatorio de contraseña por correo electrónico.
- [x] Uso de al menos dos sensores del dispositivo.
- [ ] Aplicación publicada con el nombre **Países**.

## Tecnologías

- Ionic 9 y Vue 3
- TypeScript
- Vite
- Capacitor 8 (Android e iOS)
- Supabase (PostgreSQL, autenticación y Edge Functions)

## Requisitos

- Node.js 22 o superior
- npm
- Git
- JDK 21
- Android Studio con SDK y emulador
- macOS y Xcode para compilar iOS (opcional)
- Cuenta de Supabase (a partir de la Fase 02)

## Estructura del proyecto

```text
src/
├── domain/          Entidades, value objects, puertos y errores del negocio.
├── application/     Casos de uso, DTOs y servicios de aplicación.
├── adapters/        Supabase, almacenamiento y mapeadores.
├── bootstrap/       Ensamblado de dependencias y arranque nativo.
└── entrypoint/gui/  Vistas, rutas, contexto de Vue y estilos.

android/             Proyecto nativo de Android.
ios/                 Proyecto nativo de iOS.
assets/              Recursos de ícono y pantalla de carga.
public/              Archivos públicos de la aplicación web.
scripts/             Scripts de apoyo para generar recursos nativos.
supabase/            Esquema SQL, funciones y guía del backend.
```

## Arquitectura

El proyecto sigue una arquitectura hexagonal: las reglas de negocio no dependen de
la interfaz ni de los servicios externos.

```text
┌──────────────────────────────────────────────┐
│ entrypoint/gui     Vistas, rutas y estilos   │
└───────────────────────┬──────────────────────┘
                        │ casos de uso (puertos de entrada)
┌───────────────────────▼──────────────────────┐
│ application        Servicios, DTO y mappers  │
└───────────────────────┬──────────────────────┘
                        │ puertos de salida
┌───────────────────────▼──────────────────────┐
│ domain             Modelo, value objects     │
└───────────────────────▲──────────────────────┘
                        │ implementan los puertos
┌───────────────────────┴──────────────────────┐
│ adapters           HTTP, almacenamiento      │
└──────────────────────────────────────────────┘
```

Flujo de una petición:

1. Una vista de `entrypoint/gui` llama a un caso de uso.
2. El servicio de `application` valida los datos con los value objects del dominio.
3. El servicio usa un puerto de salida que implementa un adaptador.
4. El adaptador consulta la API o la base de datos y devuelve entidades.
5. El mapper convierte la entidad en una respuesta para la vista.

El ensamblado de dependencias vive en `bootstrap/container.ts`.

## Usuarios y roles

| Acción | ADMIN | REVIEWER | MEMBER |
|---|:---:|:---:|:---:|
| Ver su propio perfil | Sí | Sí | Sí |
| Ver todos los usuarios | Sí | Sí | No |
| Crear usuarios | Sí | Sí | No |
| Editar usuarios | Sí | No | No |
| Eliminar usuarios | Sí | No | No |
| Ver países | Sí | Sí | Sí |
| Crear, editar o eliminar países | Sí | No | No |

Las políticas de seguridad de la base de datos aplican estas reglas. La creación de
usuarios se hace con una función del servidor y la eliminación con una función que
solo permite el rol `ADMIN`.

### Creación de usuarios

El alta usa la función `admin-crear-usuario` porque crear una cuenta requiere la
clave de servicio, que nunca debe llegar a la aplicación. La función valida que
quien llama esté activo y sea `ADMIN` o `REVIEWER`: un administrador elige rol y
estado, mientras que un revisor siempre crea cuentas `MEMBER` / `PENDING`.

El código está en `supabase/functions/admin-crear-usuario/index.ts` y se despliega
una sola vez:

**Desde el panel**

1. Supabase → *Edge Functions* → *Deploy a new function* → *Via Editor*.
2. Nombre: `admin-crear-usuario`.
3. Pega el contenido del archivo y pulsa *Deploy*.

**Con la CLI**

```bash
npx supabase login
npx supabase link --project-ref <REF_DE_TU_PROYECTO>
npx supabase functions deploy admin-crear-usuario
```

No hay que configurar secretos: Supabase inyecta `SUPABASE_URL`, `SUPABASE_ANON_KEY`
y `SUPABASE_SERVICE_ROLE_KEY` en la función.

### Países

Todas las cuentas activas pueden consultar el listado y el detalle de un país.
Solo el rol `ADMIN` crea, edita y elimina; las políticas de la base de datos
aplican la misma regla aunque se llame a la API directamente.

| Campo | Tipo | Obligatorio |
|---|---|:---:|
| Nombre | Texto (máximo 100 caracteres) | Sí |
| Presidente | Texto | No |
| Continente | Lista | Sí |
| Nombre del himno | Texto | No |
| Habitantes | Entero mayor o igual a 0 | Sí |
| Departamentos | Entero mayor o igual a 0 | Sí |
| Municipios | Entero mayor o igual a 0 | Sí |
| Idioma principal | Texto | No |
| Universidades | Entero mayor o igual a 0 | Sí |
| Tipo de democracia | Lista | Sí |
| URL de la bandera | Texto | No |

Continentes válidos: América, Europa, Asia, África, Oceanía y Antártida.
Tipos de democracia válidos: Presidencialista, Parlamentaria,
Semipresidencialista, Monarquía constitucional, Unipartidista y Otra.

El nombre es único: si ya existe, la app muestra "Ya existe un país con ese
nombre". El listado permite buscar por nombre, presidente o idioma y filtrar por
continente.

## Reportes

La pestaña Reportes reúne cuatro consultas parametrizadas. Los filtros se envían a
Supabase a través de los casos de uso, nunca desde la vista. Cada reporte tiene los
botones Generar y Limpiar filtros, estados de carga, vacío y error, y una tabla con
scroll horizontal.

| Reporte | Parámetros | Columnas | Totales |
|---|---|---|---|
| Países por continente | Continente (opcional) | Nombre, presidente, habitantes, idioma | Cantidad de países y suma de habitantes |
| Países por habitantes | Habitantes mínimo y máximo (opcionales) | Nombre, continente, habitantes, universidades | Cantidad y promedio de universidades |
| Usuarios por estado | Estado (opcional) | Nombre, correo, rol, estado | Cantidad de usuarios |
| Usuarios por fecha | Fecha desde y hasta (opcionales) | Nombre, correo, rol, fecha de registro | Cantidad de usuarios |

En el reporte por habitantes el mínimo no puede superar al máximo, y en el de
fechas la fecha inicial no puede ser posterior a la final; en ambos casos la app
avisa antes de consultar. La fecha final incluye todo el día (hasta las 23:59:59).

Los reportes de países están disponibles para cualquier cuenta activa. Los de
usuarios solo se muestran a `ADMIN` y `REVIEWER`, y las políticas de la base de
datos impiden que `MEMBER` consulte esas filas.

## Backend con Supabase

La aplicación se comunica directamente con Supabase mediante `@supabase/supabase-js`.
La clave pública `anon` va en el archivo `.env`; la clave `service_role` nunca se
usa en la app.

| Archivo | Responsabilidad |
|---|---|
| `adapters/supabase/SupabaseClient.ts` | Crea el cliente y valida las variables de entorno. |
| `adapters/supabase/SupabaseAuthAdapter.ts` | Inicio y cierre de sesión, registro, restauración y recuperación de clave. |
| `adapters/supabase/SupabaseUserAdapter.ts` | Consulta y edición de `usuarios` y borrado con la función administrativa. |
| `adapters/supabase/SupabaseCountryAdapter.ts` | CRUD de `paises` con filtros del servidor. |
| `adapters/storage/CapacitorAuthStorage.ts` | Guarda el token de sesión en Preferences. |

### Sesión

- Al iniciar, `main.ts` restaura la sesión guardada antes de crear el router.
- El servicio conserva una copia en memoria para que `currentSession()` sea síncrono.
- Si Supabase cierra la sesión, la copia se limpia y la app vuelve al login.
- Solo las cuentas con estado `ACTIVE` pueden iniciar sesión. Las cuentas
  `PENDING`, `INACTIVE` y `BLOCKED` reciben un mensaje claro.

Preferences no cifra la información en el dispositivo. Si se requiere cifrado
nativo, se puede reemplazar por un plugin de almacenamiento seguro sin cambiar los
adaptadores.

### Autenticación y recuperación de contraseña

1. **Registro** (`/registro`): crea la cuenta en Supabase Auth con nombre, correo y
   contraseña. El perfil queda en estado `PENDING` y todavía no puede iniciar sesión.
2. **Activación**: un administrador cambia el estado a `ACTIVE` en la tabla `usuarios`.
3. **Inicio de sesión** (`/login`): Supabase valida las credenciales y la app consulta
   el rol y el estado del perfil antes de abrir la sesión.
4. **Recuperación** (`/recuperar-clave` y `/restablecer-clave`): Supabase envía un
   código de verificación al correo, la app lo verifica y permite elegir una contraseña
   nueva.

La recuperación usa un código en lugar de un enlace porque los enlaces profundos
requieren configuración adicional en Android e iOS, mientras que el código funciona
igual en web y en el dispositivo. La plantilla del correo debe incluir `{{ .Token }}`
(ver `supabase/README.md`) y el SMTP debe estar configurado.

Por privacidad, la pantalla de solicitud siempre responde "Si el correo está
registrado, recibirás un código", exista o no la cuenta.

### Variables de entorno

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica-anon
```

Copia `.env.example` a `.env` y completa los valores. El archivo `.env` está
ignorado por Git.

## Sensores

La app usa dos sensores del dispositivo con funciones concretas:

| Sensor | Plugin | Uso |
|---|---|---|
| GPS | `@capacitor/geolocation` | Rellena la latitud y longitud de un país y ordena el listado por cercanía. |
| Acelerómetro | `@capacitor/motion` | Recarga y limpia los filtros de los listados al agitar el dispositivo. |

Los adaptadores viven en `adapters/sensors/` e implementan los puertos
`LocationProvider` y `ShakeDetector`. Las vistas solo consumen `useLocation()` y
`useShakeDetector()`, así que el dominio y la aplicación no dependen de Capacitor.

### Permisos

- **Android:** `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION`; el GPS se declara
  como función opcional.
- **iOS:** `NSLocationWhenInUseUsageDescription` explica el uso de la ubicación.
- En iOS 13 o superior, el acelerómetro pide permiso al activar "Agitar para actualizar".

### Cómo probar

1. En un emulador Android, abre **Extended controls → Location**, define un punto y
   pulsa **Set**. En el formulario de un país, usa **Usar mi ubicación**; en el
   listado, activa **Ordenar por cercanía**.
2. Para el acelerómetro, abre **Extended controls → Virtual sensors → Move** y mueve
   el dispositivo virtual; los listados se actualizan al detectar la sacudida.
3. Si se deniega el permiso de ubicación, la app muestra un mensaje y sigue
   funcionando. El navegador de escritorio no permite probar el acelerómetro, por lo
   que el control aparece deshabilitado.

## Puesta en marcha

1. Clona el repositorio:

   ```bash
   git clone https://github.com/Apache-Mapach3/user-admin-vuejs-ionic-app.git
   cd user-admin-vuejs-ionic-app
   ```

2. Instala las dependencias:

   ```bash
   npm ci
   ```

3. Configura el archivo `.env` con las variables de Supabase (ver "Backend con Supabase").

4. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Abre `http://localhost:5174`.

## Compilar para Android

Requisitos: Node.js, Android Studio con el SDK de Android, Java 21 o superior y un
AVD o un teléfono con depuración USB.

1. Instala las dependencias y sincroniza el proyecto nativo:

   ```bash
   npm ci
   npm run cap:sync
   ```

   `cap:sync` ejecuta `npm run build` y copia la web y los plugins a `android/`.

2. Abre el proyecto en Android Studio:

   ```bash
   npm run android
   ```

   Espera a que Gradle termine de sincronizar. Si compilas desde la terminal,
   configura `ANDROID_HOME` o el archivo `android/local.properties` con la ruta del SDK.

3. Crea o selecciona un AVD y pulsa ▶ para ejecutar en el emulador. Para un teléfono,
   activa la depuración USB y elige el dispositivo conectado.

4. Genera el APK de depuración desde Android Studio con
   *Build → Build Bundle(s)/APK(s) → Build APK(s)*, o desde la terminal:

   ```bash
   cd android
   ./gradlew assembleDebug
   ```

   En Windows usa `gradlew.bat assembleDebug`.

5. El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. Para
   instalarlo en un dispositivo conectado:

   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

El APK no se versiona en Git. Para entregarlo, publícalo en la sección *Releases*
del repositorio (tu fork) con la etiqueta `v1.0.0` y adjunta `app-debug.apk`.

## Comandos útiles

- `npm run build`: compila y valida los tipos.
- `npm run preview`: sirve la compilación de producción.
- `npm run test`: ejecuta las pruebas unitarias.
- `npm run cap:sync`: compila y sincroniza los proyectos nativos.
- `npm run android`: abre el proyecto en Android Studio.
- `npm run ios`: abre el proyecto en Xcode.

## Estado

El proyecto se construye por fases. La primera fase deja la base web funcionando,
el nombre **Países** y la documentación inicial. Las siguientes fases agregan el
backend, el dominio de países, la autenticación y el CRUD. La fase de sensores
incorpora el GPS y el acelerómetro.
