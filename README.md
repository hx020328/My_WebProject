# Fullstack PostgreSQL Chain

This is a minimal React + Express + PostgreSQL project for verifying the full path from browser to frontend, API, database, and a public Render URL.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file from the example and set `DATABASE_URL`:

   ```bash
   cp .env.example .env
   ```

3. Start the local dev servers:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173`.

The Vite dev server proxies `/api` requests to Express on `http://127.0.0.1:3000`.

## Production Build

Build the React app into `server/public`:

```bash
npm run build
```

Start the Express production server:

```bash
npm start
```

Open `http://localhost:3000`. Express serves both the API and the built frontend.

## API

- `GET /api/health` checks the service and database connection.
- `GET /api/messages` returns the latest 50 messages.
- `POST /api/messages` accepts `{ "text": "hello" }` and stores it in PostgreSQL.

## Render Deployment

1. Create a Render Postgres database.
2. Create a Render Web Service connected to this GitHub repository.
3. Use the same Render region for the Web Service and Postgres database.
4. Configure the Web Service:


   ```text
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

5. Add environment variables:

   ```text
   NODE_VERSION=22
   NODE_ENV=production
   DATABASE_URL=<Render Postgres internal URL>
   ```

6. Deploy and open the generated `https://*.onrender.com` URL.

Use the Render Postgres internal URL for the deployed Web Service. Use the external URL only from your local machine or external tools.
