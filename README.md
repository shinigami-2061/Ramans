# Expense Tracker

A full-stack expense tracker app built with React, Vite, Express, and local JSON persistence.

## Features

- Add, edit, and delete expenses
- Expense dashboard with totals, monthly view, categories, and transaction count
- Client-side login flow with saved user session
- Backend API persisting data to `server/db.json`
- Docker-ready production build

## Local development

```bash
npm install
npm run start
```

- Frontend: `http://localhost:5173/` (or next available Vite port)
- Backend API: `http://localhost:8080`

## Production build

```bash
npm run build
npm run server
```

Then open `http://localhost:8080`.

## Docker

Build and run the container locally:

```bash
docker build -t expensetracker:latest .
docker run -p 8080:8080 expensetracker:latest
```

The app will be available at `http://localhost:8080`.

## CI / deploy

A GitHub Actions workflow is included at `.github/workflows/ci.yml`.

## Notes

- Backend CORS allows frontend dev ports.
- The server serves static files from `dist` after `npm run build`.
- Expense data is stored in `server/db.json`.
