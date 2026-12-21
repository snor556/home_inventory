# Home Inventory Frontend

Simple vanilla JS + Vite frontend for the home inventory backend.

## Run

1. Start the backend (from `backend/`), making sure MongoDB is available.
2. In this folder:

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

The Vite dev server proxies `/api` to the backend. It reads `PORT` from
`../backend/.env` and falls back to `5000`. To call a backend on another URL
directly, set `VITE_API_URL` (for example `VITE_API_URL=http://localhost:5000/api`),
and make sure CORS is enabled on the backend.

## Features

- List all inventory items
- Add an item (name, category, quantity, unit, minimum quantity, dates)
- Edit an item
- Delete an item (with confirmation)
- Quick quantity increase/decrease
- Search by exact item name (uses `GET /api/items/search`)
- Low stock, out of stock and expiry badges
