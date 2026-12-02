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
- [ ] Uso de al menos dos sensores del dispositivo.
- [ ] Aplicación publicada con el nombre **Países**.

## Tecnologías

- Ionic 9 y Vue 3
- TypeScript
- Vite
- Capacitor 8 (Android e iOS)
- Supabase (PostgreSQL, autenticación y Edge Functions) para las siguientes fases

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
├── adapters/        Implementaciones de HTTP, almacenamiento y mapeadores.
├── bootstrap/       Ensamblado de dependencias y arranque nativo.
└── entrypoint/gui/  Vistas, rutas, contexto de Vue y estilos.

android/             Proyecto nativo de Android.
ios/                 Proyecto nativo de iOS.
assets/              Recursos de ícono y pantalla de carga.
public/              Archivos públicos de la aplicación web.
scripts/             Scripts de apoyo para generar recursos nativos.
supabase/            Configuración y funciones del backend (próximamente).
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

Las políticas de seguridad de la base de datos aplican estas reglas. La creación de
usuarios se hace con una función del servidor y la eliminación con una función que
solo permite el rol `ADMIN`.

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

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Abre `http://localhost:5174`.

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
backend, el dominio de países, la autenticación y el CRUD.
