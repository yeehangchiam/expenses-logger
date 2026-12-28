# QuickLog RM · Expense Logger

A mobile-style expense tracker in Malaysian Ringgit (RM), built with React + Vite + Tailwind CSS on the frontend and a Java Spring Boot REST API on the backend, backed by Supabase PostgreSQL. It works as a companion to an iOS Shortcut that opens the app with notification details in the URL query string.

## Architecture

```
React (Vite, GitHub Pages)
        │  fetch /api/...  (GET + POST only)
        ▼
Spring Boot REST API (backend/, port 8080)
        │  Spring Data JPA / Flyway
        ▼
Supabase PostgreSQL
```

## Features

- **Log Expense** – view the detected notification, edit the actual RM amount (for foreign-currency alerts), log with one-tap categories, duplicate guard for payments logged within the last 10 minutes, and a pending-review queue.
- **Overview** – monthly spent, income, net balance, category breakdown, recent transactions, and iOS Shortcut URL format.
- **Income** – record and delete income entries.
- **Subscriptions** – track recurring monthly bills with active/paused toggles.
- **Simulate** – preset notification payloads for testing (TNG, ShopeePay, duplicate, foreign currency).
- **iOS Shortcut URL format** – `?amount=15.50&source=TNG&raw=You+paid+RM+15.50&ts=2026-12-24+22:19`

Expenses, income, subscriptions, and pending items are all stored in PostgreSQL and accessed through the Java API.

## API

All endpoints accept and return JSON. Only `GET` and `POST` are used.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health / DB connectivity check |
| `GET` | `/api/expenses?limit=100` | List recent expenses |
| `GET` | `/api/expenses/duplicate?amount=18.50&withinMinutes=10` | Duplicate check |
| `POST` | `/api/expenses` | Create expense `{ amount, source, category, rawText, occurredAt? }` |
| `POST` | `/api/expenses/delete` | Delete one `{ id }` |
| `POST` | `/api/expenses/clear` | Clear all expenses |
| `GET` | `/api/incomes` | List incomes |
| `POST` | `/api/incomes` | Create income `{ title, amount, source, occurredOn? }` |
| `POST` | `/api/incomes/delete` | Delete income `{ id }` |
| `GET` | `/api/subscriptions` | List subscriptions |
| `POST` | `/api/subscriptions` | Create subscription `{ name, amount }` |
| `POST` | `/api/subscriptions/toggle` | Set active state `{ id, active }` |
| `POST` | `/api/subscriptions/delete` | Delete subscription `{ id }` |
| `GET` | `/api/pending` | List pending-review items |
| `POST` | `/api/pending` | Create pending item `{ amount, source, rawText, occurredAt? }` |
| `POST` | `/api/pending/delete` | Delete pending item `{ id }` |

## Backend

Requirements: Java 17+. A Maven wrapper (`mvnw` / `mvnw.cmd`) is included, so no global Maven install is needed.

The backend connects to the existing Supabase PostgreSQL database. Flyway (`backend/src/main/resources/db/migration/V1__init.sql`) ensures the `expenses` table exists and creates `incomes`, `subscriptions`, and `pending_items`.

Get the connection details from **Supabase → Project Settings → Database** (session pooler or direct connection) and set the environment variables. The URL **must start with `jdbc:`**:

```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:5432/postgres?sslmode=require
SPRING_DATASOURCE_USERNAME=postgres.<project-ref>
SPRING_DATASOURCE_PASSWORD=<database-password>
# optional
SERVER_PORT=8080
APP_CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173,https://yeehangchiam.github.io
```

### Local in-memory mode (no Supabase credentials)

For quick API/Postman testing, run with the `local` profile. It uses an in-memory H2 database (data resets on restart) and needs no environment variables:

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=local   # Windows: mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=local
```

In an IDE, either add `--spring.profiles.active=local` to the program arguments or set the environment variable `SPRING_PROFILES_ACTIVE=local` in the run configuration.

### Run against Supabase

```bash
cd backend
# set SPRING_DATASOURCE_* env vars first
./mvnw spring-boot:run      # Windows: mvnw.cmd spring-boot:run
```

Run tests (uses an in-memory H2 database):

```bash
cd backend
./mvnw test                 # Windows: mvnw.cmd test
```

> **Security note:** the API currently has no authentication. Anyone who can reach it can read or modify data, so keep it local or private until you add authentication. Once the frontend no longer talks to Supabase directly, remove the anonymous RLS policies/grants on the public tables so the publishable key cannot bypass the Java API.

## Frontend

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`). During development Vite proxies `/api` to `http://localhost:8080`; start the backend first.

### Build

```bash
npm run build
npm run preview
```

The production build is generated in `dist/`.

To point the built frontend at a deployed backend, set `VITE_API_BASE_URL` at build time:

```bash
# .env.local
VITE_API_BASE_URL=https://your-api.example.com
```

When the frontend and API are on different origins, add the frontend origin to `APP_CORS_ALLOWED_ORIGINS` on the backend.

## Deploy

- **Frontend:** push to `main`; the GitHub Actions workflow builds the app and deploys `dist/` to GitHub Pages. In the repository settings, set **Pages → Source** to **GitHub Actions**, and add a repository variable `VITE_API_BASE_URL` pointing to your deployed backend.
- **Backend:** deploy `backend/` to any Java host (Render, Railway, Fly.io, etc.) with the datasource environment variables above. Then set `APP_CORS_ALLOWED_ORIGINS` to your frontend origin.
