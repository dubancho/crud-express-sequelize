# CRUD · API REST con Express, Sequelize y SQLite

Aplicación web full stack cuyo backend expone **servicios REST para crear, leer, actualizar y eliminar (CRUD)** datos en una base de datos, y cuyo frontend es una página interactiva que explica cómo está construido el sistema y permite probar la API en vivo.

> Proyecto académico · Arquitectura Web, Entrega 1 · Duban Cardona, Medellín, Colombia.

![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520.12-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6-52B0E7?logo=sequelize&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)

## Contenido

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos](#requisitos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Cómo usar la aplicación](#cómo-usar-la-aplicación)
- [API REST](#api-rest)
- [Base de datos y ORM](#base-de-datos-y-orm)
- [Arquitectura del backend](#arquitectura-del-backend)
- [Pruebas](#pruebas)
- [Seguridad](#seguridad)
- [Scripts disponibles](#scripts-disponibles)
- [Video de presentación (opcional)](#video-de-presentación-opcional)
- [Solución de problemas](#solución-de-problemas)

## Características

- **API REST completa** con los métodos `GET`, `POST`, `PUT`, `PATCH` y `DELETE`, respuestas JSON uniformes y códigos de estado HTTP estándar.
- **ORM Sequelize**: las tablas se crean automáticamente a partir de los modelos y no hay SQL escrito a mano.
- **Demo en vivo** dentro de la página: un cliente REST que envía peticiones reales a la API y muestra, en tiempo real, **el SQL exacto que se ejecuta en SQLite** con cada petición.
- **Recorrido "Bajo el capó"**: cuatro capítulos animados con el scroll que explican el framework, el ORM, la API REST y la base de datos.
- **Consola de administración** protegida con JWT para gestionar programas y mensajes.
- **37 pruebas de integración** automatizadas sobre una base de datos en memoria.
- Página **bilingüe (español / inglés)** y música lo-fi generada en el navegador.

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Backend | Node.js, Express 5, TypeScript, Zod (validación), JSON Web Tokens, helmet, CORS, express-rate-limit |
| Datos | SQLite (archivo local), Sequelize 6 (ORM), driver `sqlite3` |
| Frontend | React 18, Vite, Tailwind CSS 3, framer-motion, Lenis (scroll suave), lucide-react |
| Pruebas | Test runner nativo de Node (`node:test`), Supertest |

## Estructura del proyecto

```
.
├── backend/                API REST (Express 5 + TypeScript)
│   ├── src/
│   │   ├── config/         Variables de entorno validadas
│   │   ├── db/             Conexión del ORM, creación de tablas y datos iniciales
│   │   ├── middlewares/    Autenticación, límites de peticiones, errores, traza SQL
│   │   ├── modules/        Un módulo por recurso: auth, programs, inquiries, playground
│   │   ├── app.ts          Configuración de Express y rutas
│   │   └── server.ts       Punto de entrada
│   ├── tests/              Pruebas de integración
│   ├── requests.http       Petición de ejemplo para cada endpoint
│   └── .env.example        Plantilla de configuración
├── frontend/               Página web (React + Vite)
│   └── src/
│       ├── sections/       Portada, Nuestra historia, Bajo el capó, Demo, Cierre
│       ├── components/     Consola de administración, panel SQL, controles
│       └── lib/            Cliente de la API, estado, traducciones (i18n), música
└── presentation/           Herramienta opcional para grabar el video de presentación
```

## Requisitos

- **Node.js 20.12 o superior** (incluye `npm`). Compruébalo con `node -v`.
- No se necesita instalar ningún servidor de base de datos: SQLite guarda todo en un archivo local.

## Instalación y ejecución

La aplicación tiene dos partes que se ejecutan al mismo tiempo, cada una en su propia terminal.

### 1. Clonar el repositorio

```bash
git clone https://github.com/<tu-usuario>/<tu-repositorio>.git
cd <tu-repositorio>
```

### 2. Backend (API)

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

La API queda disponible en **http://localhost:4000/api**. En el primer arranque, Sequelize crea el archivo `backend/data/prisma.db`, genera las tablas a partir de los modelos y carga datos de ejemplo.

### 3. Frontend (página web)

En una **segunda terminal**:

```bash
cd frontend
npm install
npm run dev
```

Abre **http://localhost:5173** en el navegador. En desarrollo, Vite redirige las peticiones `/api` al backend, así que ambos deben estar corriendo.

### Variables de entorno (`backend/.env`)

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PORT` | Puerto de la API | `4000` |
| `NODE_ENV` | `development`, `production` o `test` | `development` |
| `DATABASE_PATH` | Ruta del archivo SQLite (`:memory:` para una base temporal) | `./data/prisma.db` |
| `CORS_ORIGIN` | Orígenes permitidos, separados por comas | `http://localhost:5173` |
| `JWT_SECRET` | Secreto para firmar los tokens (mínimo 16 caracteres) | *cámbialo* |
| `JWT_EXPIRES_IN` | Duración de la sesión | `2h` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Cuenta de administrador (contraseña de mínimo 8 caracteres) | *cámbialos* |
| `PRESENTATION_MODE` | `true` abre la consola sin pedir inicio de sesión (solo demos locales) | `false` |

La API no arranca si falta una variable obligatoria o no cumple su formato, e indica cuál es.

### Compilar para producción

```bash
cd backend && npm run build && npm start
```

```bash
cd frontend && npm run build
```

La página compilada queda en `frontend/dist/` lista para cualquier hosting estático. Si la API está en otro dominio, define `VITE_API_URL` antes de compilar (ver `frontend/.env.example`). En producción `PRESENTATION_MODE` se ignora siempre.

## Cómo usar la aplicación

### Recorrido por la página

1. **Portada**: presentación del proyecto. El botón **Probar demo** abre la consola de administración.
2. **Nuestra historia**: quién construyó el proyecto.
3. **Bajo el capó**: cuatro capítulos que avanzan con el scroll:
   - **01 · Framework**: una petición `POST` recorre las capas del backend (middleware, autenticación, enrutador, controlador, servicio, repositorio).
   - **02 · ORM**: el código de un modelo de Sequelize y la tabla que genera.
   - **03 · API REST**: tarjetas con cada endpoint, su petición `curl` y su respuesta. Las tarjetas `GET` públicas tienen el botón **Enviar en vivo**.
   - **04 · Base de datos**: los esquemas de las tablas en SQLite.
4. **Demo en vivo**: prueba de los servicios REST (ver abajo).
5. **Cierre**: agradecimiento y pie de página.

En la esquina inferior derecha están los botones **Lo-fi** (activa o silencia la música) y **EN / ES** (cambia el idioma de toda la página). Ambas preferencias se guardan en el navegador.

### Demo en vivo: probar el CRUD

La sección **Demo** trabaja sobre una tabla de prueba (`mock_coffees`) con cinco cafés colombianos, así que no requiere iniciar sesión ni afecta otros datos.

| Para… | Haz esto | Resultado esperado |
|---|---|---|
| **Leer** | Elige **GET** y pulsa **Enviar petición**. Para leer uno solo, selecciona una fila de la tabla. | `200 OK` con la lista o el registro |
| **Crear** | Elige **POST**, completa nombre, origen, tueste y precio (o usa **Llenar con datos de prueba**) y envía. | `201 Created`; la fila nueva aparece resaltada |
| **Actualizar** | Selecciona una fila, elige **PUT**, cambia los campos y envía. | `200 OK`; la fila se actualiza |
| **Eliminar** | Elige **DELETE**, selecciona una fila y envía. | `204 No Content`; la fila desaparece |
| **Ver una validación** | Deja un campo inválido (por ejemplo, el nombre vacío) y envía. | `400 Bad Request` y el error bajo el campo |
| **Volver al inicio** | Pulsa **Restaurar datos de prueba**. | Vuelven los cinco registros originales |

Para cada petición, la página muestra:

- **La petición HTTP exacta** que se envía.
- **La respuesta JSON**, con su código de estado y tiempo de respuesta.
- **El panel "SQLite · en vivo"**, con el SQL que Sequelize ejecutó en la base de datos (`INSERT`, `UPDATE`, `DELETE` con sus valores reales). Si la validación rechaza la petición, indica que no se ejecutó SQL.

Los cambios se guardan de verdad en `backend/data/prisma.db`: siguen ahí al recargar la página o reiniciar la API.

### Consola de administración

1. Pulsa **Probar demo** en la portada.
2. Inicia sesión con `ADMIN_EMAIL` y `ADMIN_PASSWORD` de tu `backend/.env`. Con `PRESENTATION_MODE=true` este paso se omite.
3. En la pestaña **Programas** puedes listar, crear (**Nuevo programa**), editar (lápiz) y eliminar (papelera) programas. El formulario muestra una vista previa y los errores de validación de la API bajo cada campo.
4. En la pestaña **Mensajes** puedes filtrar por estado, cambiar el estado de un mensaje o eliminarlo.

La sesión dura lo indicado en `JWT_EXPIRES_IN` y se cierra al cerrar la pestaña.

## API REST

URL base: `http://localhost:4000/api`. Todas las respuestas son JSON:

- Listas: `{ "data": [...], "meta": { "page", "limit", "total", "totalPages" } }`
- Un registro: `{ "data": { ... } }`
- Errores: `{ "error": { "status", "message", "details?" } }`

Las rutas marcadas como *admin* requieren el encabezado `Authorization: Bearer <token>`.

### Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` → `{ token }` (JWT) |
| GET | `/auth/me` | Datos del usuario del token |
| POST | `/auth/presentation` | Token de administrador sin credenciales, solo con `PRESENTATION_MODE=true` |

### Programas

| Método | Ruta | Acceso | Respuestas |
|---|---|---|---|
| GET | `/programs?page=&limit=` | público | 200 |
| GET | `/programs/:id` | público | 200 · 404 |
| POST | `/programs` | admin | 201 · 400 · 409 |
| PUT | `/programs/:id` | admin | 200 · 400 · 404 · 409 |
| PATCH | `/programs/:id` | admin | 200 · 400 · 404 |
| DELETE | `/programs/:id` | admin | 204 · 404 |

### Mensajes (inquiries)

| Método | Ruta | Acceso | Respuestas |
|---|---|---|---|
| POST | `/inquiries` | público, con límite de peticiones | 201 · 400 |
| GET | `/inquiries?status=&page=&limit=` | admin | 200 |
| GET | `/inquiries/:id` | admin | 200 · 404 |
| PUT | `/inquiries/:id` | admin | 200 · 400 · 404 |
| PATCH | `/inquiries/:id` | admin | 200 · 400 · 404 |
| DELETE | `/inquiries/:id` | admin | 204 · 404 |

### Demo (playground)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/playground/coffees` | Lista todos los cafés |
| GET | `/playground/coffees/:id` | Un café |
| POST | `/playground/coffees` | Crea `{ name, origin, roast: light \| medium \| dark, price }` → 201 |
| PUT | `/playground/coffees/:id` | Reemplaza todos los campos → 200 |
| DELETE | `/playground/coffees/:id` | Elimina → 204 |
| POST | `/playground/coffees/reset` | Restaura los cinco registros originales |

Estas rutas son públicas porque solo tocan la tabla de prueba. Tienen un límite de 120 escrituras cada 15 minutos por IP y la tabla admite como máximo 30 registros. Cada respuesta incluye el encabezado `X-Executed-SQL` con el SQL ejecutado.

### Ejemplos con curl

```bash
# Leer todos los cafés
curl http://localhost:4000/api/playground/coffees

# Crear uno
curl -X POST http://localhost:4000/api/playground/coffees \
  -H "Content-Type: application/json" \
  -d '{"name":"Huila Lavado","origin":"Huila","roast":"medium","price":45000}'

# Eliminar el registro 3
curl -X DELETE http://localhost:4000/api/playground/coffees/3
```

El archivo [`backend/requests.http`](backend/requests.http) trae una petición lista para cada endpoint, para usar con REST Client (VS Code) o el cliente HTTP de JetBrains.

## Base de datos y ORM

- **Motor:** SQLite, guardado en `backend/data/prisma.db` (configurable con `DATABASE_PATH`).
- **ORM:** Sequelize 6. Cada tabla se define una sola vez como un modelo:

| Modelo | Tabla | Uso |
|---|---|---|
| `modules/programs/program.model.ts` | `programs` | Programas gestionados desde la consola |
| `modules/inquiries/inquiry.model.ts` | `inquiries` | Mensajes |
| `modules/playground/coffee.model.ts` | `mock_coffees` | Datos de la demo en vivo |

- **Creación de tablas:** al iniciar, `sequelize.sync()` genera las sentencias `CREATE TABLE` y `CREATE INDEX` a partir de los modelos (tipos, `NOT NULL`, `UNIQUE`, valores por defecto, índices y las columnas `created_at` / `updated_at`).
- **Acceso a datos:** los repositorios solo llaman métodos del modelo (`findAll`, `findByPk`, `create`, `update`, `destroy`…). Sequelize genera el SQL y escapa cada valor.
- En desarrollo, la terminal de la API muestra cada sentencia SQL con el prefijo `[orm]`.

## Arquitectura del backend

Cada recurso es un módulo dividido en capas, cada una con una sola responsabilidad:

| Capa | Archivo | Responsabilidad |
|---|---|---|
| Rutas | `*.routes.ts` | Asocia método + URL al controlador; aplica autenticación y límites |
| Controlador | `*.controller.ts` | Valida la petición, elige el código de estado y da forma al JSON |
| Servicio | `*.service.ts` | Reglas de negocio (no encontrado, duplicados, actualizaciones parciales) |
| Repositorio | `*.repository.ts` | Única capa que accede a la base de datos, a través del modelo |
| Modelo | `*.model.ts` | Modelo del ORM: tabla, columnas, tipos y restricciones |
| Esquema | `*.schema.ts` | Esquemas de validación con Zod y tipos de TypeScript |

## Pruebas

```bash
cd backend
npm test
```

Las **37 pruebas de integración** usan una base de datos SQLite en memoria (no tocan tus datos) y verifican:

- Cada operación CRUD de todos los recursos, incluida la demo.
- La validación y los errores 400, 401, 404 y 409.
- Los encabezados de seguridad.
- El límite de registros y la restauración de la demo.
- El modo presentación y el encabezado con el SQL ejecutado.
- Que el ORM creó cada tabla con las columnas esperadas.

## Seguridad

- **Autenticación:** JWT firmado con un secreto del `.env` y algoritmo fijo; las credenciales se comparan en tiempo constante.
- **Autorización:** las lecturas públicas son abiertas; las escrituras (salvo el formulario público y la demo) requieren token de administrador.
- **Validación:** todo cuerpo, parámetro y consulta pasa por un esquema Zod; los modelos validan de nuevo.
- **Inyección SQL:** no hay SQL armado a mano; Sequelize parametriza cada consulta.
- **Encabezados HTTP:** `helmet` (CSP, HSTS, `nosniff`, protección contra iframes); sin `x-powered-by`.
- **CORS:** solo los orígenes de `CORS_ORIGIN`.
- **Límites:** de peticiones generales, de intentos de inicio de sesión, del formulario público y de escrituras en la demo; cuerpos JSON de máximo 10 KB.
- **Errores:** un manejador central devuelve JSON uniforme sin exponer trazas internas.
- **Secretos:** viven en `.env`, que no se sube al repositorio.

## Scripts disponibles

| Carpeta | Comando | Qué hace |
|---|---|---|
| `backend` | `npm run dev` | API en modo desarrollo, con recarga automática |
| `backend` | `npm test` | Ejecuta las pruebas de integración |
| `backend` | `npm run build` / `npm start` | Compila a `dist/` y ejecuta la versión compilada |
| `backend` | `npm run seed` | Carga los datos de ejemplo si la base está vacía |
| `backend` | `npm run typecheck` | Revisa los tipos de TypeScript |
| `frontend` | `npm run dev` | Página en modo desarrollo |
| `frontend` | `npm run build` | Compila la página a `dist/` |
| `frontend` | `npm run preview` | Sirve la versión compilada |
| `frontend` | `npm run lint` | Revisa el código con oxlint |

## Video de presentación (opcional)

La carpeta `presentation/` graba automáticamente un recorrido en video por la página (1600×900, 30 fps) y puede añadirle una narración grabada con tu voz. No es necesaria para usar la aplicación.

Requiere la API y la página corriendo con `PRESENTATION_MODE=true`, `ffmpeg` y Chrome, Brave, Edge o Chromium instalado.

```bash
cd presentation
npm install
npm run record:es
```

El video, el guion con tiempos y los subtítulos quedan en `presentation/output/`. Para narrarlo con tu voz, graba un audio por cada bloque de [`presentation/voz/GUION.md`](presentation/voz/GUION.md) (`01.m4a` … `19.m4a`) en `presentation/voz/` y ejecuta:

```bash
npm run voice:analyze
npm run record:es
npm run voice:mix
```

El resultado es `presentation/output/crud-walkthrough-es-voz.mp4`. Grabar restaura los datos de la demo.

## Solución de problemas

| Problema | Solución |
|---|---|
| `Invalid environment configuration` al iniciar la API | Falta `backend/.env` o una variable no cumple su formato. Copia `.env.example` y revisa el mensaje. |
| La página carga pero la demo muestra un error de red | La API no está corriendo. Inicia `npm run dev` en `backend`. |
| `EADDRINUSE` (puerto en uso) | Otro proceso usa el puerto 4000 o 5173. Ciérralo o cambia `PORT` en `.env`. |
| `409` al crear en la demo | La tabla de prueba llegó a 30 registros. Pulsa **Restaurar datos de prueba**. |
| `429 Too Many Requests` | Se superó el límite de peticiones. Espera unos minutos. |
| Quiero empezar con la base de datos vacía | Detén la API, borra `backend/data/` y vuelve a iniciarla. |
| No suena la música | Los navegadores solo permiten sonido después de un clic; haz clic en la página o en **Lo-fi**. |

## Autor

**Duban Cardona**, desarrollador backend · Medellín, Colombia.
