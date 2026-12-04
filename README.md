# Países

Aplicación móvil para consultar y administrar países y usuarios. Está construida con
Ionic, Vue y Capacitor, y organizada con arquitectura hexagonal para separar las
reglas de negocio de la interfaz y de los servicios externos. El backend es Supabase
(PostgreSQL, autenticación y Edge Functions).

## Capturas

Las imágenes van en `docs/capturas/`. Todavía no se han agregado, así que esta tabla
sirve como guía para tomarlas y enlazarlas:

| Archivo sugerido | Pantalla |
|---|---|
| `docs/capturas/login.png` | Inicio de sesión con el nombre **Países** |
| `docs/capturas/inicio.png` | Pantalla principal con el resumen y el menú |
| `docs/capturas/usuarios.png` | Listado de usuarios con búsqueda y filtros |
| `docs/capturas/paises.png` | Listado de países y orden por cercanía |
| `docs/capturas/reporte-paises.png` | Reporte de países por continente |
| `docs/capturas/reporte-usuarios.png` | Reporte de usuarios por estado |
| `docs/capturas/sensores.png` | Uso del GPS en el formulario de un país |

Cuando estén listas, se pueden mostrar con Markdown:

```md
![Listado de países](docs/capturas/paises.png)
```

## Cumplimiento de requerimientos

| Requerimiento | Estado | Dónde se cumple |
|---|:---:|---|
| Base de datos relacional en internet | Cumple | Supabase (PostgreSQL) |
| CRUD de la tabla `usuarios` | Cumple | Pantallas de usuarios y repositorio de Supabase |
| CRUD de la tabla `paises` | Cumple | Pantallas de países y repositorio de Supabase |
| Dos reportes parametrizados por tabla | Cumple | Cuatro reportes en `views/reports/` |
| Inicio de sesión | Cumple | `AuthView` y Supabase Auth |
| Recordatorio de contraseña por correo | Cumple | Código de Supabase Auth con SMTP propio |
| Al menos dos sensores | Cumple | GPS y acelerómetro con Capacitor |
| Aplicación con el nombre **Países** | Cumple | Configuración web y proyectos nativos |

El esquema y las políticas están en `supabase/schema.sql`; los casos de uso en
`src/application/services/`; los adaptadores en `src/adapters/`; las pantallas en
`src/entrypoint/gui/views/`. El alta de usuarios pasa por la función
`admin-crear-usuario` y el borrado por una función restringida a `ADMIN`.

## Tecnologías y versiones

| Tecnología | Versión |
|---|---|
| Node.js | 22 o superior (probado con 26) |
| Ionic | 9.0 |
| Vue | 3.5 |
| TypeScript | 5.9 |
| Vite | 7 |
| Capacitor | 8.6 (Android e iOS) |
| Supabase JS | 2.120 |
| Vitest | 5.1 |

## Estructura del proyecto

```text
src/
├── domain/            Reglas del negocio, sin dependencias de la interfaz.
│   ├── model/         Entidades User y Country.
│   ├── valueobjects/  Validación de nombres, correos, continentes, etc.
│   ├── ports/out/     Contratos de persistencia, autenticación y sensores.
│   ├── services/      Cálculo de distancia entre coordenadas (Haversine).
│   ├── constants/     Roles, estados, continentes y tipos de democracia.
│   └── exceptions/    Error de dominio con mensajes en español.
├── application/
│   ├── services/      Casos de uso de usuarios, países y reportes.
│   ├── ports/in/      Interfaz UseCases que consume la interfaz gráfica.
│   ├── dto/           Comandos, consultas y respuestas.
│   └── mapper/        Conversión de entidades a respuestas.
├── adapters/
│   ├── supabase/      Cliente, autenticación y repositorios.
│   ├── storage/       Sesión cifrada en Android/iOS; Preferences en web.
│   ├── sensors/       GPS y acelerómetro con Capacitor.
│   └── dto/, mapper/  Conversión entre filas de la base y entidades.
├── bootstrap/         container.ts (ensamblado) y native.ts (arranque nativo).
└── entrypoint/gui/    App.vue, router, contexto de Vue y estilos.
    └── views/         Pantallas de la app y subcarpeta reports/.
supabase/              Esquema SQL, guía del backend y Edge Function.
scripts/               Verificación de Supabase y generación de recursos nativos.
android/, ios/         Proyectos nativos de Capacitor.
assets/, public/       Íconos, pantalla de carga y archivos públicos.
docs/capturas/         Capturas de pantalla para este README.
```

### Arquitectura hexagonal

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
│ adapters           Supabase, sensores        │
└──────────────────────────────────────────────┘
```

Una vista llama a un caso de uso, el servicio valida con los value objects y usa un
puerto de salida que implementa un adaptador. El adaptador consulta Supabase o el
sensor y el mapper devuelve una respuesta lista para la vista. El ensamblado vive en
`src/bootstrap/container.ts`.

## Cómo clonar y poner en marcha

### 1. Requisitos

- Node.js 22 o superior y npm.
- Git.
- Una cuenta de Supabase.
- Para compilar en Android: JDK 21 y Android Studio con el SDK.
- Para iOS: macOS con Xcode (opcional).

### 2. Clonar e instalar

```bash
git clone https://github.com/Apache-Mapach3/user-admin-vuejs-ionic-app.git
cd user-admin-vuejs-ionic-app
npm ci
```

### 3. Crear el proyecto de Supabase

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto.
2. Abre **SQL Editor**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql)
   y pulsa **Run**.
3. Comprueba en **Table Editor** que `usuarios` y `paises` aparecen con RLS activo.

La guía detallada, incluido el correo y la función de alta, está en
[`supabase/README.md`](supabase/README.md).

### 4. Configurar las variables de entorno

Copia `.env.example` a `.env` y completa los valores del panel de Supabase
(**Project Settings → API**):

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica-anon
```

Usa solo la clave pública `anon`. La clave `service_role` nunca va en la app ni en el
repositorio. El archivo `.env` está ignorado por Git.

### 5. Verificar la conexión

```bash
npm run verificar:supabase
```

Debe responder:

```text
✔ REST responde (HTTP 200)
✔ Auth responde
```

El script lee `.env` en ejecución y no imprime las claves.

### 6. Iniciar la aplicación

```bash
npm run dev
```

Abre `http://localhost:5174`. Para probar en un dispositivo usa la sección de
compilación de Android.

## Correo, alta de usuarios y primer administrador

### Servidor SMTP

La recuperación de contraseña necesita un SMTP propio, porque el servicio integrado de
Supabase tiene límites muy bajos. En **Authentication → Emails → SMTP Settings** activa
**Enable custom SMTP** y usa, por ejemplo, Brevo (`smtp-relay.brevo.com`, puerto 587) o
Gmail (`smtp.gmail.com`, con contraseña de aplicación). Después envía un correo de
prueba desde el panel.

### Plantilla del código de recuperación

En **Authentication → Emails → Templates → Reset Password**, usa el asunto
`Código para restablecer tu contraseña — Países` y un cuerpo con el token:

```html
<h2>Restablecer contraseña</h2>
<p>Tu código de recuperación es:</p>
<p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
<p>Ingresa este código en la app. Si no lo solicitaste, ignora este mensaje.</p>
```

La app pide un código en lugar de un enlace porque los enlaces profundos requieren
configuración adicional en Android e iOS.

### Función `admin-crear-usuario`

Crear una cuenta necesita la clave de servicio, así que se hace en el servidor. La
función valida que quien llama esté activo y sea `ADMIN` o `REVIEWER`. Despliégala una
vez:

```bash
npx supabase login
npx supabase link --project-ref TU_PROJECT_REF
npx supabase functions deploy admin-crear-usuario
```

No hay que configurar secretos obligatorios: Supabase inyecta `SUPABASE_URL`,
`SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` en la función. Si la app se publica en
otro dominio, define `ALLOWED_ORIGINS` con los orígenes permitidos separados por comas.

### Primer administrador

1. En **Authentication → Users → Add user**, crea el correo y la contraseña y marca
   **Auto Confirm User**.
2. En **SQL Editor** ejecuta, cambiando el correo:

   ```sql
   update public.usuarios
   set role = 'ADMIN', status = 'ACTIVE'
   where email = 'tu_correo@ejemplo.com';
   ```

3. Inicia sesión en la app con esa cuenta. Desde ahí ya puedes activar las cuentas que
   se registren y crear usuarios con rol y estado.

## Roles y permisos

| Acción | ADMIN | REVIEWER | MEMBER |
|---|:---:|:---:|:---:|
| Ver su propio perfil | Sí | Sí | Sí |
| Ver todos los usuarios | Sí | Sí | No |
| Crear usuarios | Sí | Sí | No |
| Editar usuarios | Sí | No | No |
| Eliminar usuarios | Sí | No | No |
| Ver países | Sí | Sí | Sí |
| Crear, editar o eliminar países | Sí | No | No |

Las políticas de la base de datos aplican las mismas reglas aunque se llame a la API
directamente. Un revisor solo puede crear cuentas `MEMBER` con estado `PENDING`; un
administrador elige rol y estado.

## Países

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
| Latitud y longitud | Decimales opcionales | No |

Continentes válidos: América, Europa, Asia, África, Oceanía y Antártida. Tipos de
democracia: Presidencialista, Parlamentaria, Semipresidencialista, Monarquía
constitucional, Unipartidista y Otra. El nombre es único y la app avisa si ya existe.
El listado permite buscar por nombre, presidente o idioma y filtrar por continente.

## Reportes

La pestaña Reportes reúne cuatro consultas parametrizadas. Los filtros se envían a
través de los casos de uso, nunca desde la vista. Cada reporte tiene los botones
Generar y Limpiar filtros, estados de carga, vacío y error, y una tabla con scroll
horizontal.

| Reporte | Parámetros | Columnas | Totales |
|---|---|---|---|
| Países por continente | Continente | Nombre, presidente, habitantes, idioma | Cantidad y habitantes |
| Países por habitantes | Mínimo y máximo | Nombre, continente, habitantes, universidades | Cantidad y promedio |
| Usuarios por estado | Estado | Nombre, correo, rol, estado | Cantidad |
| Usuarios por fecha | Fechas desde y hasta | Nombre, correo, rol, fecha de registro | Cantidad |

Todos los parámetros son opcionales.

En el reporte por habitantes el mínimo no puede superar al máximo, y en el de fechas la
fecha inicial no puede ser posterior a la final; en ambos casos la app avisa antes de
consultar. La fecha final incluye todo el día. Los reportes de usuarios solo se
muestran a `ADMIN` y `REVIEWER`.

## Sensores

| Sensor | Plugin | Uso |
|---|---|---|
| GPS | `@capacitor/geolocation` | Rellena la latitud y longitud de un país y ordena el listado por cercanía. |
| Acelerómetro | `@capacitor/motion` | Recarga y limpia los filtros de los listados al agitar el dispositivo. |

Los adaptadores viven en `src/adapters/sensors/` e implementan los puertos
`LocationProvider` y `ShakeDetector`. Las vistas solo consumen `useLocation()` y
`useShakeDetector()`, así que el dominio y la aplicación no dependen de Capacitor.

### Permisos

- **Android:** `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION`; el GPS se declara
  como función opcional.
- **iOS:** `NSLocationWhenInUseUsageDescription` explica el uso de la ubicación.
- En iOS 13 o superior, el acelerómetro pide permiso al activar "Agitar para actualizar".

### Cómo probar

1. En un emulador Android abre **Extended controls → Location**, define un punto y
   pulsa **Set**. En el formulario de un país usa **Usar mi ubicación**; en el listado
   activa **Ordenar por cercanía**.
2. Para el acelerómetro abre **Extended controls → Virtual sensors → Move** y mueve el
   dispositivo virtual; los listados se recargan al detectar la sacudida.
3. Si se deniega el permiso de ubicación, la app muestra un mensaje y sigue funcionando.
   El navegador de escritorio no permite probar el acelerómetro, por lo que el control
   aparece deshabilitado.

## Compilación para Android y APK

Requisitos: Node.js, Android Studio con el SDK, Java 21 o superior y un AVD o un
teléfono con depuración USB.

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

   Si compilas desde la terminal, configura `ANDROID_HOME` o el archivo
   `android/local.properties` con la ruta del SDK.

3. Crea o selecciona un AVD y pulsa ▶. Para un teléfono, activa la depuración USB y
   elige el dispositivo conectado.

4. Genera el APK de depuración desde Android Studio con
   *Build → Build Bundle(s)/APK(s) → Build APK(s)*, o desde la terminal:

   ```bash
   cd android
   ./gradlew assembleDebug
   ```

   En Windows usa `gradlew.bat assembleDebug`.

5. El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. Para instalarlo:

   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

El APK no se versiona en Git. Para entregarlo, publícalo en *Releases* del fork con la
etiqueta `v1.0.0` y adjunta `app-debug.apk`.

## Scripts de npm

| Script | Qué hace |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo en el puerto 5174. |
| `npm run build` | Valida los tipos y genera la compilación en `dist/`. |
| `npm run preview` | Sirve la compilación de producción. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest. |
| `npm run cap:sync` | Compila y sincroniza la web y los plugins con Android e iOS. |
| `npm run android` | Abre el proyecto nativo en Android Studio. |
| `npm run ios` | Abre el proyecto nativo en Xcode. |
| `npm run verificar:supabase` | Comprueba REST y Auth sin imprimir las claves. |

## Seguridad

- **Sesión:** en Android e iOS el token se guarda con
  `@aparajita/capacitor-secure-storage`, que usa el Keystore y el Llavero del sistema.
  En el navegador se mantiene `Preferences`.
- **Base de datos:** `usuarios` y `paises` tienen RLS activo. Las políticas limitan las
  filas y las operaciones según el rol, y el rol `anon` no tiene lectura sobre `paises`.
- **Alta de usuarios:** la Edge Function `admin-crear-usuario` valida al llamador, no
  expone errores internos y responde solo a los orígenes de `ALLOWED_ORIGINS`.
- **Actualizaciones:** después de actualizar el repositorio, vuelve a ejecutar
  `supabase/schema.sql` en el SQL Editor y despliega de nuevo la función.

## Solución de problemas

- **El correo de recuperación no llega.** Revisa el SMTP propio, la carpeta de spam y
  que la plantilla incluya `{{ .Token }}`. El servicio integrado de Supabase solo envía
  a miembros de la organización.
- **Supabase aparece pausado.** El plan gratuito pausa los proyectos sin actividad.
  Reactívalo en el panel antes de la demostración; mientras tanto la app muestra un
  error de conexión.
- **Se denegó el permiso de ubicación.** Actívalo en los ajustes de la app. En el
  navegador se pide al pulsar **Usar mi ubicación**. Sin permiso, la app sigue
  funcionando y solo se pierden las coordenadas y el orden por cercanía.
- **El acelerómetro no responde.** El navegador de escritorio no lo expone. Prueba en
  el emulador con **Virtual sensors** o en un teléfono; en iOS concede el permiso al
  activar **Agitar para actualizar**.
- **Gradle o JDK fallan.** Comprueba que usas JDK 21, que `ANDROID_HOME` o
  `android/local.properties` apuntan al SDK y que ejecutaste `npm run cap:sync`.
- **Una cuenta no puede iniciar sesión.** Su estado debe ser `ACTIVE`. Un
  administrador la activa desde la pantalla de usuarios.
- **`npm ci` falla.** Verifica la versión de Node (22 o superior), borra
  `node_modules` y vuelve a intentarlo.

## Credenciales de demostración

No se publican correos ni contraseñas en el repositorio. Para la demostración:

1. Crea el administrador desde el panel de Supabase y asígnale `ADMIN` / `ACTIVE` con
   el SQL de la sección del primer administrador.
2. Crea una cuenta de ejemplo en `/registro` y actívala desde la app con el
   administrador; así se prueba el flujo real de alta y activación.
3. Guarda las claves de demostración en un gestor de contraseñas y entrégalas por el
   medio que indique el curso, nunca en Git.

## Estado del proyecto

La versión 1.0.0 incluye la base web con la marca **Países**, el backend en Supabase,
el dominio y los adaptadores, la autenticación con recuperación de clave, los CRUD de
usuarios y países, los cuatro reportes parametrizados y los sensores de GPS y
acelerómetro. Esta fase cierra la documentación y la auditoría del repositorio.
