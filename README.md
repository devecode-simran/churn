# RetainIQ

Retention workspace for Blinkit-style quick-commerce: churn radar, customer 360, revenue at risk, and campaign simulation.

This repo is the **frontend**. Deploy it on **Vercel**. The API is [`devecode-simran/churn-api`](https://github.com/devecode-simran/churn-api) (FastAPI + Supabase Postgres).

## Local

```bash
cp .env.example .env
npm install
npm run dev
```

`.env`:

```
VITE_API_URL=http://localhost:8000
```

Open [http://localhost:5173](http://localhost:5173). Start the API from the `churn-api` repo first.

## Deploy on Vercel

1. Import this GitHub repo.
2. Framework: Vite.
3. Environment variable (set **before** the production build — Vite inlines it):

```
VITE_API_URL=https://YOUR-API.onrender.com
```

No trailing slash. After the Vercel URL exists, add it to `CORS_ORIGINS` on the API and redeploy the API.
