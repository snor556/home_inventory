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
directly, set `VITE_API_URL` (for example `VITE_API_URL=http://localhost:5000/api`).

## Structure

- `src/services/api.js` – axios client and calls for all backend endpoints
- `src/components/ItemForm.js` – add/edit form with category dropdown, validation
  and error messages
- `src/components/ItemList.js` – item cards with expiry/stock badges, edit,
  delete and quantity +/- buttons
- `src/constants/categories.js` – the 10 item categories (kept in sync with
  `backend/constants/categories.js`)
- `src/utils/itemStatus.js` – expiry date formatting and status helpers
- `src/main.js` – app state, search, tabs/filters and data loading
- `src/style.css` – styles

## Features

- List all inventory items with expiry badges (Fresh, Expires today/soon,
  Expired, No expiry) and stock badges (Low stock, Finished)
- Add and edit items with a category dropdown (10 categories), inline field
  validation and server error messages
- Delete an item (with confirmation)
- Quick quantity +/- using `PATCH /api/items/:id/stock` (`bought` / `used`)
- Search by exact item name (`GET /api/items/search`)
- Filter by category using `GET /api/items?category=...`
- Tabs/filters combined with the category filter:
  - **All** – every item
  - **Finished** – items with quantity `0`
  - **Expiring** – expired items and items expiring within 3 days

## Categories

`Fruits`, `Vegetables`, `Dairy`, `Meat & Seafood`, `Grains & Pulses`,
`Snacks & Sweets`, `Beverages`, `Spices & Condiments`, `Frozen Foods`,
`Household & Cleaning`.
