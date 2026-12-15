# CRUD · REST API with Express, Sequelize & SQLite

A full-stack web application whose backend exposes **RESTful services to create, read, update and delete (CRUD)** records in a relational database. The frontend is an interactive page that explains how the system is built and lets you exercise the API live.

> Academic project · Web Architecture, Assignment 1 · Duban Cardona, Medellín, Colombia.

![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520.12-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6-52B0E7?logo=sequelize&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-44%20passing-brightgreen)

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Using the application](#using-the-application)
- [REST API reference](#rest-api-reference)
- [Database and ORM](#database-and-orm)
- [Backend architecture](#backend-architecture)
- [Testing](#testing)
- [Security](#security)
- [Available scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)
- [Author](#author)

## Features

- **Complete REST API** supporting `GET`, `POST`, `PUT`, `PATCH` and `DELETE`, with consistent JSON envelopes and standard HTTP status codes.
- **Sequelize ORM**: tables are generated from the model definitions, and the codebase contains no hand-written SQL.
- **Live demo** built into the page: a REST client that sends real requests to the API and shows, in real time, **the exact SQL each request executes on SQLite**.
- **"Under the hood" walkthrough**: four scroll-driven chapters covering the framework, the ORM, the REST API and the database.
- **Admin console** secured with JSON Web Tokens to manage programs and inquiries.
- **44 automated tests**: integration tests against an in-memory database and unit tests of the business rules.
- **Bilingual interface** (English / Spanish) and generative lo-fi background music rendered in the browser.

## Tech stack

| Layer | Technologies |
|---|---|
| Backend | Node.js, Express 5, TypeScript, Zod (validation), JSON Web Tokens, helmet, CORS, express-rate-limit |
| Data | SQLite (local file), Sequelize 6 (ORM), `sqlite3` driver |
| Frontend | React 18, Vite, Tailwind CSS 3, framer-motion, Lenis (smooth scrolling), lucide-react |
| Testing | Node.js built-in test runner (`node:test`), Supertest |

## Project structure

```
.
├── backend/                REST API (Express 5 + TypeScript)
│   ├── src/
│   │   ├── config/         Validated environment variables
│   │   ├── db/             ORM connection, table sync and seed data
│   │   ├── middlewares/    Authentication, rate limiting, error handling, SQL tracing
│   │   ├── modules/        One module per resource: auth, programs, inquiries, playground
│   │   ├── app.ts          Express setup and route registration
│   │   └── server.ts       Entry point
│   ├── tests/              Integration tests
│   ├── requests.http       Ready-made request for every endpoint
│   └── .env.example        Configuration template
└── frontend/               Web client (React + Vite)
    └── src/
        ├── sections/       Hero, Our story, Under the hood, Live demo, Closing
        ├── components/     Admin console, live SQL panel, UI controls
        └── lib/            API client, state, translations (i18n), music engine
```

## Prerequisites

- **Node.js 20.12 or later** (ships with `npm`). Check with `node -v`.
- No database server is required: SQLite stores everything in a local file.

## Getting started

The application has two parts that run side by side, each in its own terminal.

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
```

### 2. Start the backend (API)

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

The API is now available at **http://localhost:4000/api**. On first start, Sequelize creates `backend/data/crud.db`, generates the tables from the models and loads sample data.

### 3. Start the frontend (web client)

In a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser. During development, Vite proxies every `/api` request to the backend, so both processes must be running.

### Environment variables (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Port the API listens on | `4000` |
| `NODE_ENV` | `development`, `production` or `test` | `development` |
| `DATABASE_PATH` | SQLite file path (`:memory:` for a throwaway database) | `./data/crud.db` |
| `CORS_ORIGIN` | Allowed browser origins, comma-separated | `http://localhost:5173` |
| `JWT_SECRET` | Secret used to sign tokens (at least 16 characters) | *change it* |
| `JWT_EXPIRES_IN` | Session lifetime | `2h` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Administrator account (password of at least 8 characters) | *change them* |
| `PRESENTATION_MODE` | `true` opens the admin console without the login form (local demos only) | `false` |

The API validates its configuration at startup and refuses to run if a required variable is missing or malformed, naming the offending variable.

### Production build

```bash
cd backend && npm run build && npm start
```

```bash
cd frontend && npm run build
```

The compiled client is written to `frontend/dist/` and can be deployed to any static host. If the API is served from a different origin, set `VITE_API_URL` before building (see `frontend/.env.example`). `PRESENTATION_MODE` is always disabled when `NODE_ENV=production`.

## Using the application

### Page tour

1. **Hero**: project introduction. The **Try Demo** button opens the admin console.
2. **Our story**: who built the project.
3. **Under the hood**: four chapters that advance as you scroll:
   - **01 · Framework**: a `POST` request travels through each backend layer (middleware, authentication, router, controller, service, repository).
   - **02 · ORM**: a Sequelize model definition and the table it generates.
   - **03 · REST API**: one card per endpoint with its `curl` request and response. Public `GET` cards include a **Send it live** button.
   - **04 · Database**: the SQLite table schemas.
4. **Live demo**: hands-on CRUD testing (see below).
5. **Closing**: thank-you note and footer.

The bottom-right corner holds the **Lo-fi** button (play or mute the music) and the **EN / ES** switch (changes the language of the whole page). Both preferences are stored in the browser.

### Live demo: testing the CRUD operations

The **Live demo** section operates on a dedicated sample table (`mock_coffees`) seeded with five Colombian coffees, so it requires no sign-in and never affects other data.

| To… | Do this | Expected result |
|---|---|---|
| **Read** | Select **GET** and click **Send request**. To fetch a single record, select a table row first. | `200 OK` with the list or the record |
| **Create** | Select **POST**, fill in name, origin, roast and price (or use **Fill with mock data**) and send. | `201 Created`; the new row is highlighted |
| **Update** | Select a row, choose **PUT**, edit the fields and send. | `200 OK`; the row is updated |
| **Delete** | Select **DELETE**, pick a row and send. | `204 No Content`; the row disappears |
| **Trigger validation** | Submit an invalid value (for example, an empty name). | `400 Bad Request` with the error shown under the field |
| **Start over** | Click **Restore mock data**. | The five original records are restored |

For every request, the page displays:

- **The exact HTTP request** being sent.
- **The JSON response**, with its status code and response time.
- **The "SQLite · live" panel**, listing the SQL statements Sequelize executed (`INSERT`, `UPDATE`, `DELETE` with their actual values). When validation rejects a request, the panel confirms that no SQL ran.

Changes are persisted to `backend/data/crud.db`: they survive page reloads and API restarts.

### Admin console

1. Click **Try Demo** in the hero.
2. Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `backend/.env`. This step is skipped when `PRESENTATION_MODE=true`.
3. The **Programs** tab lets you list, create (**New program**), edit (pencil icon) and delete (trash icon) programs. The form shows a live preview and surfaces the API's validation errors under each field.
4. The **Inquiries** tab lets you filter by status, update an inquiry's status or delete it.

Sessions last for `JWT_EXPIRES_IN` and end when the browser tab is closed.

## REST API reference

Base URL: `http://localhost:4000/api`. Every response is JSON:

- Collections: `{ "data": [...], "meta": { "page", "limit", "total", "totalPages" } }`
- Single resources: `{ "data": { ... } }`
- Errors: `{ "error": { "status", "message", "details?" } }`

Routes marked *admin* require the header `Authorization: Bearer <token>`.

### Authentication

| Method | Path | Description |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` → `{ token }` (JWT) |
| GET | `/auth/me` | Returns the token's owner |
| POST | `/auth/presentation` | Issues an admin token without credentials, only when `PRESENTATION_MODE=true` |

### Programs

| Method | Path | Access | Responses |
|---|---|---|---|
| GET | `/programs?page=&limit=` | public | 200 |
| GET | `/programs/:id` | public | 200 · 404 |
| POST | `/programs` | admin | 201 · 400 · 409 |
| PUT | `/programs/:id` | admin | 200 · 400 · 404 · 409 |
| PATCH | `/programs/:id` | admin | 200 · 400 · 404 |
| DELETE | `/programs/:id` | admin | 204 · 404 |

### Inquiries

| Method | Path | Access | Responses |
|---|---|---|---|
| POST | `/inquiries` | public, rate limited | 201 · 400 |
| GET | `/inquiries?status=&page=&limit=` | admin | 200 |
| GET | `/inquiries/:id` | admin | 200 · 404 |
| PUT | `/inquiries/:id` | admin | 200 · 400 · 404 |
| PATCH | `/inquiries/:id` | admin | 200 · 400 · 404 |
| DELETE | `/inquiries/:id` | admin | 204 · 404 |

### Playground (live demo)

| Method | Path | Description |
|---|---|---|
| GET | `/playground/coffees` | List every coffee |
| GET | `/playground/coffees/:id` | Retrieve one coffee |
| POST | `/playground/coffees` | Create `{ name, origin, roast: light \| medium \| dark, price }` → 201 |
| PUT | `/playground/coffees/:id` | Replace every field → 200 |
| DELETE | `/playground/coffees/:id` | Delete → 204 |
| POST | `/playground/coffees/reset` | Restore the five original records |

These routes are public because they only touch the sample table. Writes are limited to 120 per 15 minutes per IP, and the table holds at most 30 rows. Every response carries an `X-Executed-SQL` header with the statements that were executed.

### curl examples

```bash
# List every coffee
curl http://localhost:4000/api/playground/coffees

# Create one
curl -X POST http://localhost:4000/api/playground/coffees \
  -H "Content-Type: application/json" \
  -d '{"name":"Huila Washed","origin":"Huila","roast":"medium","price":45000}'

# Delete record 3
curl -X DELETE http://localhost:4000/api/playground/coffees/3
```

[`backend/requests.http`](backend/requests.http) contains a ready-to-run request for every endpoint, compatible with the VS Code REST Client and the JetBrains HTTP Client.

## Database and ORM

- **Engine:** SQLite, stored at `backend/data/crud.db` (configurable through `DATABASE_PATH`).
- **ORM:** Sequelize 6. Each table is defined once, as a model:

| Model | Table | Purpose |
|---|---|---|
| `modules/programs/program.model.ts` | `programs` | Programs managed from the admin console |
| `modules/inquiries/inquiry.model.ts` | `inquiries` | Inquiries |
| `modules/playground/coffee.model.ts` | `mock_coffees` | Live demo data |

- **Schema generation:** at startup, `sequelize.sync()` emits the `CREATE TABLE` and `CREATE INDEX` statements from the models: column types, `NOT NULL`, `UNIQUE`, defaults, indexes and the `created_at` / `updated_at` timestamps.
- **Data access:** repositories only call model methods (`findAll`, `findByPk`, `create`, `update`, `destroy`, …). Sequelize generates every query and parameterizes every value.
- In development, the API terminal logs each SQL statement with an `[orm]` prefix.

## Backend architecture

Each resource is a self-contained module split into layers with a single responsibility each:

| Layer | File | Responsibility |
|---|---|---|
| Routes | `*.routes.ts` | Maps HTTP method + path to a controller; applies auth and rate limits |
| Controller | `*.controller.ts` | Validates the request, selects the status code, shapes the JSON response |
| Service | `*.service.ts` | Business rules (not found, duplicates, partial updates) |
| Repository | `*.repository.ts` | Storage contract (interface) and its Sequelize implementation; the only layer that touches the database |
| Model | `*.model.ts` | ORM model: table name, columns, types and constraints |
| Schema | `*.schema.ts` | Zod validation schemas and TypeScript types |
| Module | `index.ts` | Wires the module: repository → service → controller → router |

Cross-cutting concerns live in `src/middlewares` (authentication, rate limiting, error handling, SQL tracing), `src/config` (validated environment), `src/db` (connection, schema sync, seed) and `src/utils` (HTTP errors, pagination, shared validation).

### Design principles (SOLID)

- **Single responsibility:** each layer has one reason to change. Controllers know HTTP, services know the business rules, repositories know storage.
- **Open/closed:** a new resource is added as a new module and registered in `app.ts`, without modifying the existing ones.
- **Liskov substitution:** any object that fulfils a repository interface can replace the Sequelize implementation. The unit tests swap in in-memory fakes and the services behave the same.
- **Interface segregation:** each repository interface exposes only the operations its service uses, and modules receive only what they need (for example, `requireAuth` rather than the whole auth service).
- **Dependency inversion:** services depend on repository interfaces, controllers on services and the auth middleware on a token-verification function. Concrete implementations are injected through factory functions (`createProgramService(repository)`), and `app.ts` is the single composition root where everything is wired.

## Testing

```bash
cd backend
npm test
```

The suite has **44 tests** and never touches your local data.

**Unit tests** (`tests/services.test.ts`) exercise the business rules in isolation: the services receive in-memory fake repositories instead of Sequelize, so no database or HTTP is involved (unique program numbers, 404s, pagination, the playground row cap).

**Integration tests** (`tests/api.test.ts`) send real HTTP requests to the application backed by an in-memory SQLite database and cover:

- Every CRUD operation on every resource, including the playground.
- Validation and error handling (400, 401, 404, 409).
- Security headers.
- The playground row cap and reset.
- Presentation mode and the executed-SQL header.
- That the ORM created every table with the expected columns.

## Security

- **Authentication:** JWTs signed with a secret from `.env` and verified with a fixed algorithm; credentials are compared in constant time.
- **Authorization:** public reads are open; every write (except the public inquiry endpoint and the playground) requires an admin token.
- **Input validation:** every body, path parameter and query string is validated with Zod; the ORM models validate again.
- **SQL injection:** no SQL is concatenated by hand; Sequelize parameterizes every query.
- **HTTP headers:** `helmet` (CSP, HSTS, `nosniff`, frame protection); `x-powered-by` is disabled.
- **CORS:** restricted to the origins listed in `CORS_ORIGIN`.
- **Abuse protection:** global, login, inquiry and playground rate limits; JSON bodies capped at 10 KB.
- **Error handling:** a central handler returns consistent JSON and never leaks stack traces.
- **Secrets:** kept in `.env`, which is excluded from version control.

## Available scripts

| Directory | Command | Description |
|---|---|---|
| `backend` | `npm run dev` | Start the API in development mode with hot reload |
| `backend` | `npm test` | Run the integration test suite |
| `backend` | `npm run build` / `npm start` | Compile to `dist/` and run the compiled build |
| `backend` | `npm run seed` | Load sample data if the database is empty |
| `backend` | `npm run typecheck` | Type-check the codebase |
| `frontend` | `npm run dev` | Start the web client in development mode |
| `frontend` | `npm run build` | Build the client to `dist/` |
| `frontend` | `npm run preview` | Serve the production build locally |
| `frontend` | `npm run lint` | Lint the code with oxlint |

## Troubleshooting

| Problem | Solution |
|---|---|
| `Invalid environment configuration` when starting the API | `backend/.env` is missing or a variable is malformed. Copy `.env.example` and read the error message. |
| The page loads but the demo reports a network error | The API is not running. Run `npm run dev` in `backend`. |
| `EADDRINUSE` (port already in use) | Another process is using port 4000 or 5173. Stop it or change `PORT` in `.env`. |
| `409` when creating a record in the demo | The sample table reached 30 rows. Click **Restore mock data**. |
| `429 Too Many Requests` | The rate limit was exceeded. Wait a few minutes. |
| Starting over with an empty database | Stop the API, delete `backend/data/` and start it again. |
| No music plays | Browsers only allow audio after a user interaction: click anywhere on the page or on **Lo-fi**. |

## Author

**Duban Cardona**, backend developer · Medellín, Colombia.
