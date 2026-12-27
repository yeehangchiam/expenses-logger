# QuickLog RM · Expense Logger

A mobile-style expense tracker in Malaysian Ringgit (RM), built with React, Vite, Tailwind CSS, and Supabase. It works as a companion to an iOS Shortcut that opens the app with notification details in the URL query string.

## Features

- **Log Expense** – view the detected notification, edit the actual RM amount (for foreign-currency alerts), log with one-tap categories, duplicate guard for payments logged within the last 10 minutes, and a pending-review queue.
- **Overview** – monthly spent, income, net balance, category breakdown, recent transactions, and iOS Shortcut URL format.
- **Income** – record and delete income entries (stored in localStorage).
- **Subscriptions** – track recurring monthly bills with active/paused toggles (stored in localStorage).
- **Simulate** – preset notification payloads for testing (TNG, ShopeePay, duplicate, foreign currency).
- **iOS Shortcut URL format** – `?amount=15.50&source=TNG&raw=You+paid+RM+15.50&ts=2026-12-24+22:19`

Expenses are stored in Supabase when configured, with localStorage fallback for local/offline use. Income, subscriptions, and pending items live in localStorage.

## Development

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

The production build is generated in `dist/`.

## Supabase

The app uses the `expenses` table:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key, default `gen_random_uuid()` |
| `amount` | `numeric` | not null |
| `source` | `text` | bank / e-wallet name |
| `category` | `text` | selected category |
| `raw_text` | `text` | raw notification text |
| `occurred_at` | `timestamptz` | not null, default `now()` |

Optional environment overrides (defaults point at the project's Supabase instance):

```bash
# .env.local
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

## Deploy

Push to `main`; the GitHub Actions workflow builds the app and deploys `dist/` to GitHub Pages. In the repository settings, set **Pages → Source** to **GitHub Actions**.
