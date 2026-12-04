# Países

![Versión](https://img.shields.io/badge/versión-1.0.0-2ea44f)
![Ionic](https://img.shields.io/badge/Ionic-9-3880FF?logo=ionic&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-8.6-119EFF?logo=capacitor&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)

Aplicación móvil para consultar y administrar **países** y **usuarios**. Está construida
con **Ionic, Vue 3, TypeScript y Capacitor**, y usa **Supabase** como backend
(PostgreSQL, autenticación y Edge Functions). El código sigue una **arquitectura
hexagonal**, de modo que las reglas del negocio no dependen de la interfaz ni de los
servicios externos.

La app permite iniciar sesión, recuperar la contraseña por correo, gestionar usuarios
con roles y estados, mantener el registro de países, generar reportes parametrizados y
usar dos sensores del dispositivo: **GPS** y **acelerómetro**.

## Tabla de contenido

1. [Descripción general](#1-descripción-general)
2. [Capturas](#2-capturas)
3. [Stack tecnológico](#3-stack-tecnológico)
4. [Arquitectura](#4-arquitectura)
5. [Estructura del proyecto](#5-estructura-del-proyecto)
6. [Herramientas necesarias](#6-herramientas-necesarias)
7. [Clonar e instalar](#7-clonar-e-instalar)
8. [Configurar Supabase](#8-configurar-supabase)
9. [Ejecutar en desarrollo](#9-ejecutar-en-desarrollo)
10. [Ejecutar en Android](#10-ejecutar-en-android)
11. [Ejecutar en iOS](#11-ejecutar-en-ios)
12. [Funcionalidades](#12-funcionalidades)
13. [Roles y permisos](#13-roles-y-permisos)
14. [Modelo de datos](#14-modelo-de-datos)
15. [Reportes](#15-reportes)
16. [Sensores](#16-sensores)
17. [Scripts disponibles](#17-scripts-disponibles)
18. [Pruebas y calidad](#18-pruebas-y-calidad)
19. [Seguridad](#19-seguridad)
20. [Solución de problemas](#20-solución-de-problemas)
21. [Credenciales de demostración](#21-credenciales-de-demostración)
22. [Estado del proyecto](#22-estado-del-proyecto)

## 1. Descripción general

**Países** es una aplicación académica pensada para demostrar un flujo completo de
desarrollo móvil: interfaz con Ionic y Vue, dominio independiente, persistencia en una
base de datos relacional en internet, autenticación, reportes y uso de sensores.

### Requisitos que cumple

| Requisito | Dónde se cumple |
|---|---|
| Base de datos relacional en internet | Supabase (PostgreSQL) |
| CRUD de la tabla `usuarios` | Pantalla de usuarios y Edge Function de alta |
| CRUD de la tabla `paises` | Pantalla de países |
| Dos reportes parametrizados por tabla | Cuatro reportes en la pestaña Reportes |
| Inicio de sesión | Pantalla de login con Supabase Auth |
| Recordatorio de contraseña por correo | Código de recuperación con SMTP propio |
| Mínimo dos sensores | GPS y acelerómetro con Capacitor |
| La aplicación se llama **Países** | Nombre web, Android e iOS |

### Datos de la aplicación

| Dato | Valor |
|---|---|
| Nombre | Países |
| Versión | 1.0.0 |
| Paquete Android | `com.nexo.users` |
| Plataforma web | Vite, puerto 5174 |
| Backend | Supabase |

## 2. Capturas

Las imágenes se guardan en `docs/capturas/`. Mientras no estén disponibles, esta tabla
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

## 3. Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Interfaz | Ionic | 9.0 |
| Framework | Vue | 3.5 |
| Lenguaje | TypeScript | 5.9 |
| Empaquetador | Vite | 7 |
| Rutas | Vue Router | 4.5 |
| Móvil | Capacitor | 8.6 |
| Backend | Supabase (PostgreSQL, Auth, Edge Functions) | Servicio en la nube |
| Sesión segura | `@aparajita/capacitor-secure-storage` | 8.0 |
| Pruebas | Vitest | 5.1 |
| Calidad | ESLint, typescript-eslint y eslint-plugin-vue | 10 / 8 / 10 |
| Integración continua | GitHub Actions | Node 22 |

## 4. Arquitectura

El proyecto aplica **arquitectura hexagonal**. La regla principal es que el dominio y
la aplicación no conocen Vue, Ionic, Capacitor ni Supabase.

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

| Capa | Responsabilidad |
|---|---|
| `domain` | Entidades, value objects, constantes, errores y puertos de salida. No importa frameworks. |
| `application` | Casos de uso, DTO, mappers y puertos de entrada. Orquesta el dominio. |
| `adapters` | Implementaciones concretas: Supabase, almacenamiento seguro, GPS y acelerómetro. |
| `bootstrap` | Ensamblado de dependencias y arranque nativo. |
| `entrypoint/gui` | Vistas Vue, router, contexto de la aplicación y estilos. |

Una vista llama a un caso de uso; el caso de uso valida con los value objects y usa un
puerto; un adaptador implementa ese puerto y habla con Supabase o con el sensor. El
ensamblado vive en `src/bootstrap/container.ts`.

## 5. Estructura del proyecto

```text
.
├── .github/
│   └── workflows/ci.yml          Pruebas, tipos y compilación en cada push
├── android/                      Proyecto nativo Android (Capacitor)
├── assets/                       Recursos de marca (SVG)
├── docs/capturas/                Capturas usadas por este README
├── ios/                          Proyecto nativo iOS (Capacitor + SPM)
├── public/                       Archivos públicos de la web
├── scripts/
│   ├── generate-native-assets.mjs
│   └── verificar-supabase.mjs    Comprueba REST y Auth sin imprimir claves
├── src/
│   ├── domain/
│   │   ├── constants/            Roles, estados, continentes y democracias
│   │   ├── exceptions/           Errores de dominio y de API
│   │   ├── model/                Entidades User, Country y Session
│   │   ├── ports/out/            Contratos de persistencia y sensores
│   │   ├── services/             Cálculo de distancia (Haversine)
│   │   └── valueobjects/         Validación de nombres, correos, números...
│   ├── application/
│   │   ├── dto/                  Comandos, consultas y respuestas
│   │   ├── mapper/               Entidades a respuestas
│   │   ├── ports/in/             Interfaz UseCases que consume la interfaz
│   │   └── services/             Casos de uso y pruebas
│   ├── adapters/
│   │   ├── dto/                  Filas de la base de datos
│   │   ├── mapper/               Filas a entidades
│   │   ├── sensors/              GPS y acelerómetro con Capacitor
│   │   ├── storage/              Sesión cifrada en Android/iOS
│   │   └── supabase/             Cliente, autenticación y repositorios
│   ├── bootstrap/
│   │   ├── container.ts          Ensamblado de dependencias
│   │   └── native.ts             Arranque de la app nativa
│   ├── entrypoint/gui/
│   │   ├── views/                Pantallas y subcarpeta reports/
│   │   ├── App.vue
│   │   ├── context.ts
│   │   ├── router.ts
│   │   ├── router-guard.ts
│   │   └── styles.css
│   ├── main.ts
│   └── env.d.ts
├── supabase/
│   ├── functions/admin-crear-usuario/index.ts
│   ├── README.md                 Guía detallada del backend
│   └── schema.sql                Tablas, RLS, permisos y trigger
├── .env.example                  Plantilla de variables de entorno
├── capacitor.config.ts           Configuración de Capacitor
├── eslint.config.js              Configuración de ESLint
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── INFORME_CORRECCIONES.md       Informe de la auditoría técnica
```

## 6. Herramientas necesarias

| Herramienta | Versión recomendada | Uso | Obligatoria |
|---|---|---|---|
| Git | 2.40 o superior | Clonar y versionar el proyecto | Sí |
| Node.js | 22 LTS o superior | Compilar y ejecutar la app | Sí |
| npm | 10 o superior | Instalar dependencias | Sí |
| Cuenta de Supabase | Plan gratuito | Base de datos, Auth y Edge Functions | Sí |
| SMTP | Brevo o Gmail con contraseña de aplicación | Recuperación de contraseña | Sí para el correo real |
| JDK | 21 | Compilar Android | Sí para Android |
| Android Studio | Última estable | SDK 36, Gradle y emulador | Sí para Android |
| Xcode | Versión compatible con Capacitor 8 | Compilar iOS | Solo macOS |
| VS Code | Opcional | Editar el código | No |

> No hace falta instalar las CLI de Ionic o Capacitor de forma global: los comandos del
> proyecto usan las dependencias locales mediante `npm` y `npx`.

### Verificar las herramientas

```bash
git --version
node --version
npm --version
java -version
```

En Windows, `java -version` debe mostrar Java 21. Si tienes varias versiones, configura
`JAVA_HOME` con la ruta del JDK 21 antes de compilar Android.

## 7. Clonar e instalar

### 7.1 Clonar el repositorio

```bash
git clone https://github.com/Apache-Mapach3/user-admin-vuejs-ionic-app.git
cd user-admin-vuejs-ionic-app
```

Si vas a trabajar desde tu propio fork, cambia la URL por la de tu fork. Mantén `origin`
apuntando a tu repositorio y no hagas push al repositorio original.

### 7.2 Instalar dependencias

```bash
npm ci
```

`npm ci` instala exactamente las versiones de `package-lock.json`. Si el archivo no
existe o estás actualizando dependencias, usa `npm install`.

### 7.3 Crear el archivo de entorno

Copia la plantilla y completa los datos de tu proyecto de Supabase:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Contenido esperado:

```env
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica-anon
```

- Usa solo la clave pública **anon**.
- La clave `service_role` nunca va en la app ni en el repositorio.
- `.env` está ignorado por Git. No lo subas ni lo compartas.

### 7.4 Configurar Supabase

Sigue la guía completa en [`supabase/README.md`](supabase/README.md). Como mínimo debes:

1. Crear el proyecto en Supabase.
2. Ejecutar `supabase/schema.sql` en el SQL Editor.
3. Configurar el SMTP y la plantilla de recuperación.
4. Desplegar la Edge Function `admin-crear-usuario`.
5. Crear el primer usuario `ADMIN` y activarlo.

### 7.5 Verificar la conexión

```bash
npm run verificar:supabase
```

Debe responder:

```text
✔ REST responde (HTTP 200)
✔ Auth responde
```

El script lee `.env` en ejecución y no imprime las claves.

## 8. Configurar Supabase

### 8.1 Crear el proyecto

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto.
2. Elige una región cercana.
3. Guarda la contraseña de la base de datos en un gestor de contraseñas.

### 8.2 Ejecutar el esquema

1. Abre **SQL Editor → New query**.
2. Pega el contenido completo de [`supabase/schema.sql`](supabase/schema.sql).
3. Pulsa **Run**.
4. Comprueba en **Table Editor** que `usuarios` y `paises` tienen **RLS enabled**.

El script es idempotente: puedes volver a ejecutarlo para actualizar políticas y
permisos sin perder los datos. Si actualizas desde una versión anterior, ejecuta también:

```sql
revoke select on public.paises from anon;
alter default privileges in schema public revoke select on tables from anon;
```

### 8.3 Configurar el correo

1. En **Authentication → Sign In / Providers → Email**, deja el proveedor habilitado y
   desactiva **Confirm email** (la activación la hace un administrador).
2. Configura la longitud mínima de contraseña en 8 caracteres.
3. En **Authentication → Emails → SMTP Settings**, activa **Enable custom SMTP** con
   Brevo o Gmail.
4. En **Authentication → Emails → Templates → Reset Password**, usa un asunto como
   `Código para restablecer tu contraseña — Países` y un cuerpo que incluya
   `{{ .Token }}`.

### 8.4 Desplegar la Edge Function

```bash
npx supabase login
npx supabase link --project-ref TU_PROJECT_REF
npx supabase functions deploy admin-crear-usuario
```

Supabase inyecta `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` en la
función. Si publicas la app en otro dominio, define `ALLOWED_ORIGINS` con los orígenes
permitidos separados por comas:

```bash
npx supabase secrets set ALLOWED_ORIGINS="https://tu-dominio.com,capacitor://localhost"
```

### 8.5 Crear el primer administrador

1. En **Authentication → Users → Add user**, crea el correo y la contraseña y marca
   **Auto Confirm User**.
2. En **SQL Editor**, ejecuta cambiando el correo:

```sql
update public.usuarios
set role = 'ADMIN', status = 'ACTIVE'
where email = 'tu_correo@ejemplo.com';
```

3. Inicia sesión en la app con esa cuenta.

## 9. Ejecutar en desarrollo

```bash
npm run dev
```

Abre `http://localhost:5174`. Este modo sirve para trabajar la interfaz en el navegador;
no instala la app en el teléfono.

Para comprobar que todo compila antes de subir cambios:

```bash
npm run build
```

## 10. Ejecutar en Android

La app es compatible con **Android 7.0 o superior** (`minSdk 24`) y compila contra el
SDK 36.

### 10.1 Preparar el teléfono

1. Activa **Opciones de desarrollador** tocando siete veces **Número de compilación**.
2. Activa **Depuración USB**.
   - En Xiaomi, Redmi o POCO activa también **Instalar vía USB**.
3. Conecta el teléfono por USB y elige **Transferir archivos**.
4. Acepta el aviso **¿Permitir depuración USB?**.

Verifica la conexión:

```bash
adb devices
```

Debe aparecer el dispositivo como `device`. Si `adb` no está en el PATH, usa la ruta del
SDK:

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb devices
```

### 10.2 Sincronizar el proyecto nativo

```bash
npm run cap:sync
```

Este comando compila la web y copia el resultado y los plugins a `android/`. Es
obligatorio después de cambiar código web o instalar un plugin nativo.

### 10.3 Abrir Android Studio

```bash
npm run android
```

En Android Studio:

1. Espera a que termine **Gradle Sync**.
2. Selecciona el teléfono en la lista de dispositivos.
3. Pulsa ▶ **Run**.

Si Gradle falla por la versión de Java, entra a **File → Settings → Build, Execution,
Deployment → Build Tools → Gradle → Gradle JDK** y selecciona **JDK 21**.

### 10.4 Instalar desde la terminal

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.13.1"
cd android
.\gradlew.bat installDebug
```

También puedes usar:

```bash
npx cap run android
```

### 10.5 Generar el APK

```powershell
cd android
.\gradlew.bat assembleDebug
```

El APK queda en:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

Vuelve a la raíz del proyecto (`cd ..`) e instálalo en el teléfono:

```powershell
adb install -r android\app\build\outputs\apk\debug\app-debug.apk
```

El APK no se versiona en Git. Para entregarlo, publícalo en **Releases** del repositorio.

## 11. Ejecutar en iOS

Requiere macOS con Xcode instalado.

```bash
npm run cap:sync
npm run ios
```

En Xcode selecciona un simulador o un dispositivo y pulsa ▶. Para instalar en un
dispositivo físico necesitas una cuenta de desarrollador de Apple y configurar la firma.

## 12. Funcionalidades

- Inicio de sesión con correo y contraseña.
- Registro de cuentas con estado inicial `PENDING`.
- Recuperación de contraseña mediante código enviado por correo.
- Listado, búsqueda, creación, edición y eliminación de usuarios.
- Activación, desactivación y bloqueo de cuentas.
- CRUD completo de países con trece campos.
- Búsqueda de países por nombre, presidente o idioma.
- Filtro por continente y orden por cercanía usando GPS.
- Actualización del listado al agitar el dispositivo.
- Cuatro reportes parametrizados con totales.
- Sesión persistente y cifrada en dispositivos nativos.
- Interfaz en español y diseño adaptable a móvil.

## 13. Roles y permisos

| Acción | ADMIN | REVIEWER | MEMBER |
|---|:---:|:---:|:---:|
| Ver su propio perfil | Sí | Sí | Sí |
| Ver todos los usuarios | Sí | Sí | No |
| Crear usuarios | Sí | Sí | No |
| Editar usuarios | Sí | No | No |
| Eliminar usuarios | Sí | No | No |
| Ver países | Sí | Sí | Sí |
| Crear, editar o eliminar países | Sí | No | No |

Las políticas RLS aplican las mismas reglas aunque se llame a la API directamente. Un
revisor solo puede crear cuentas `MEMBER` con estado `PENDING`; un administrador elige
rol y estado. Una cuenta solo puede iniciar sesión cuando está `ACTIVE`.

## 14. Modelo de datos

### `usuarios`

| Campo | Tipo | Notas |
|---|---|---|
| `id` | UUID | Referencia a `auth.users` |
| `name` | VARCHAR(100) | Nombre visible |
| `email` | VARCHAR(255) | Único |
| `role` | VARCHAR(10) | `ADMIN`, `MEMBER` o `REVIEWER` |
| `status` | VARCHAR(10) | `ACTIVE`, `INACTIVE`, `PENDING` o `BLOCKED` |
| `created_at` | TIMESTAMPTZ | Fecha de registro |

### `paises`

| Campo | Tipo | Obligatorio |
|---|---|:---:|
| `nombre` | Texto (máximo 100 caracteres) | Sí |
| `presidente` | Texto | No |
| `continente` | Lista | Sí |
| `nombre_himno` | Texto | No |
| `num_habitantes` | Entero mayor o igual a 0 | Sí |
| `num_departamentos` | Entero mayor o igual a 0 | Sí |
| `num_municipios` | Entero mayor o igual a 0 | Sí |
| `idioma_ppal` | Texto | No |
| `num_universidades` | Entero mayor o igual a 0 | Sí |
| `tipo_democracia` | Lista | Sí |
| `latitud` | Decimal entre -90 y 90 | No |
| `longitud` | Decimal entre -180 y 180 | No |
| `bandera_url` | Texto | No |

Continentes válidos: América, Europa, Asia, África, Oceanía y Antártida. Tipos de
democracia: Presidencialista, Parlamentaria, Semipresidencialista, Monarquía
constitucional, Unipartidista y Otra. El nombre del país es único.

## 15. Reportes

| Reporte | Parámetros | Columnas | Totales |
|---|---|---|---|
| Países por continente | Continente | Nombre, presidente, habitantes, idioma | Cantidad y habitantes |
| Países por habitantes | Mínimo y máximo | Nombre, continente, habitantes, universidades | Cantidad y promedio |
| Usuarios por estado | Estado | Nombre, correo, rol, estado | Cantidad |
| Usuarios por fecha | Fechas desde y hasta | Nombre, correo, rol, fecha de registro | Cantidad |

Todos los parámetros son opcionales. En el reporte por habitantes el mínimo no puede
superar al máximo; en el de fechas la fecha inicial no puede ser posterior a la final.
La fecha final incluye todo el día. Los reportes de usuarios solo se muestran a `ADMIN`
y `REVIEWER`.

## 16. Sensores

| Sensor | Plugin | Uso |
|---|---|---|
| GPS | `@capacitor/geolocation` | Rellena latitud y longitud de un país y ordena el listado por cercanía. |
| Acelerómetro | `@capacitor/motion` | Recarga y limpia los filtros de los listados al agitar el dispositivo. |

Los adaptadores viven en `src/adapters/sensors/` e implementan los puertos
`LocationProvider` y `ShakeDetector`. Las vistas solo consumen `useLocation()` y
`useShakeDetector()`, así que el dominio y la aplicación no dependen de Capacitor.

### Permisos

- **Android:** `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION`; el GPS se declara como
  función opcional.
- **iOS:** `NSLocationWhenInUseUsageDescription` explica el uso de la ubicación.
- En iOS 13 o superior, el acelerómetro pide permiso al activar **Agitar para actualizar**.

### Cómo probar

1. En un emulador Android abre **Extended controls → Location**, define un punto y pulsa
   **Set**. En el formulario de un país usa **Usar mi ubicación**; en el listado activa
   **Ordenar por cercanía**.
2. Para el acelerómetro abre **Extended controls → Virtual sensors → Move** y mueve el
   dispositivo virtual; los listados se recargan al detectar la sacudida.
3. Si se deniega el permiso de ubicación, la app muestra un mensaje y sigue funcionando.
   El navegador de escritorio no permite probar el acelerómetro, por lo que el control
   aparece deshabilitado.

## 17. Scripts disponibles

| Script | Qué hace |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo en el puerto 5174. |
| `npm run build` | Valida los tipos y genera la compilación en `dist/`. |
| `npm run preview` | Sirve la compilación de producción. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest. |
| `npm run lint` | Revisa el código con ESLint. |
| `npm run cap:sync` | Compila y sincroniza la web y los plugins con Android e iOS. |
| `npm run android` | Abre el proyecto nativo en Android Studio. |
| `npm run ios` | Abre el proyecto nativo en Xcode. |
| `npm run verificar:supabase` | Comprueba REST y Auth sin imprimir las claves. |

## 18. Pruebas y calidad

```bash
npm test
npx vue-tsc --noEmit
npm run lint
npm run build
```

El proyecto tiene **68 pruebas** distribuidas en 7 archivos. Cubren value objects,
cálculo de distancias, reportes, servicios de aplicación y el guard del router.

El workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) ejecuta pruebas,
revisión de tipos y compilación en cada push y pull request con Node 22.

## 19. Seguridad

- **Sesión:** en Android e iOS el token se guarda con
  `@aparajita/capacitor-secure-storage`, que usa el Keystore y el Llavero del sistema.
  En el navegador se mantiene `Preferences`.
- **Base de datos:** `usuarios` y `paises` tienen RLS activo. Las políticas limitan las
  filas y las operaciones según el rol, y el rol `anon` no tiene lectura sobre `paises`.
- **Alta de usuarios:** la Edge Function `admin-crear-usuario` valida al llamador, no
  expone errores internos y responde solo a los orígenes de `ALLOWED_ORIGINS`.
- **Secretos:** `.env` está ignorado por Git y la clave `service_role` solo existe como
  secreto dentro de Supabase.
- **Actualizaciones:** después de actualizar el repositorio, vuelve a ejecutar
  `supabase/schema.sql` y despliega de nuevo la Edge Function.

## 20. Solución de problemas

- **El correo de recuperación no llega.** Revisa el SMTP propio, la carpeta de spam y que
  la plantilla incluya `{{ .Token }}`. El servicio integrado de Supabase solo envía a
  miembros de la organización.
- **Supabase aparece pausado.** El plan gratuito pausa los proyectos sin actividad.
  Reactívalo en el panel antes de la demostración.
- **Se denegó el permiso de ubicación.** Actívalo en los ajustes de la app. En el
  navegador se pide al pulsar **Usar mi ubicación**.
- **El acelerómetro no responde.** El navegador de escritorio no lo expone. Prueba en el
  emulador con **Virtual sensors** o en un teléfono.
- **Gradle o JDK fallan.** Comprueba que usas JDK 21, que `ANDROID_HOME` o
  `android/local.properties` apuntan al SDK y que ejecutaste `npm run cap:sync`.
- **`adb devices` no muestra el teléfono.** Cambia el cable, el puerto USB o el modo de
  conexión; acepta la autorización de depuración y reinicia el servidor con
  `adb kill-server` y `adb start-server`.
- **Una cuenta no puede iniciar sesión.** Su estado debe ser `ACTIVE`. Un administrador
  la activa desde la pantalla de usuarios.
- **`npm ci` falla.** Verifica la versión de Node (22 o superior), borra `node_modules` y
  vuelve a intentarlo.
- **La app no conecta con Supabase.** Revisa el `.env`, la conexión del teléfono y que el
  proyecto no esté pausado.

## 21. Credenciales de demostración

No se publican correos ni contraseñas en el repositorio. Para la demostración:

1. Crea el administrador desde el panel de Supabase y asígnale `ADMIN` / `ACTIVE` con el
   SQL de la sección del primer administrador.
2. Crea una cuenta de ejemplo en `/registro` y actívala desde la app con el administrador;
   así se prueba el flujo real de alta y activación.
3. Guarda las claves de demostración en un gestor de contraseñas y entrégalas por el
   medio que indique el curso, nunca en Git.

## 22. Estado del proyecto

La versión **1.0.0** incluye:

- Base web con la marca **Países**.
- Backend en Supabase con tablas, RLS y Edge Function.
- Dominio y adaptadores con arquitectura hexagonal.
- Autenticación con recuperación de clave.
- CRUD de usuarios y países.
- Cuatro reportes parametrizados.
- Sensores de GPS y acelerómetro.
- Compilación para Android e iOS.
- Pruebas, ESLint, integración continua y sesión segura en dispositivos nativos.

El detalle de la última auditoría técnica está en
[`INFORME_CORRECCIONES.md`](INFORME_CORRECCIONES.md).
