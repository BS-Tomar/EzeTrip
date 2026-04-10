## EzeTrip — AI travel recommendations (Ollama + React + Express)

### Prereqs
- **Node.js**: 18+
- **Ollama** running locally; model:

```bash
ollama pull llama3
```

### Setup
From `travel-app/`:

```bash
npm install
cd client && npm install
cd ../server && npm install
cd ..
```

Env files:
- **`travel-app/.env`** — copy from **`.env.example`** (sets **`API_PORT`**; default **5001**). Vite’s dev proxy uses this port.
- **`server/.env`** — copy from `server/.env.example` and set a strong **`JWT_SECRET`**.  
  Avoid putting a conflicting **`PORT`** here unless you also set matching **`API_PORT`** in `travel-app/.env`.

### Run (dev) — recommended
From **`travel-app/`** (starts **API first**, waits for `/health`, then **Vite**):

```bash
npm run dev
```

**Windows:** double‑click **`start-dev.bat`** (creates `.env` from `.env.example` if missing).

- UI: `http://localhost:5173`
- API: `http://127.0.0.1:<API_PORT>` (default **5001**)
- Health: `http://127.0.0.1:5001/health`

If you only run **`cd client && npm run dev`**, the UI has **no API** unless you also start the server on the **same** port as **`API_PORT`** in `travel-app/.env`.

In dev, the browser calls **`/api/...`**; Vite proxies that to the API. You normally **do not** need `VITE_API_URL` in `client/.env`.

### API routes
- `POST /auth/register`
- `POST /auth/login`
- `POST /recommend` (JWT required)
- `GET /history` (JWT required)
- `GET /history/:id` (JWT required)
