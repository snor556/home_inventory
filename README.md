# Home Inventory

**Project name:** Home Inventory

**Description:** I built this to track my home groceries and reduce food waste. It keeps a simple inventory of items with quantities, units, categories, minimum stock levels and expiry dates, so you know what you already have, what is running low, what is finished and what needs to be bought next.

---

## Features

- **Full CRUD for inventory items** — create, view, update (`PUT` or `PATCH`) and delete items.
- **Expiry tracking** — every item gets a computed expiry status: `fresh`, `expiring-soon`, `expired` or `no-expiry`, shown as colour-coded badges in the UI.
- **Finished and low-stock lists** — dedicated API endpoints (`GET /api/items/finished`, `GET /api/items/low-stock`) plus UI tabs/filters for All / Finished / Expiring.
- **10-item category system** — category dropdown when adding/editing an item, category validation on the backend, and category filtering backed by `GET /api/items?category=...`.
- **Search** — exact-name item search (`GET /api/items/search?itemName=...`).
- **Stock adjustments** — quick quantity `+` / `−` buttons update stock through `PATCH /api/items/:id/stock` and record a `StockLog` entry (`bought`, `used`, `wasted`).
- **Validation and error handling** — required fields, trimmed names, non-negative quantities, unit/category enums, expiry date ordering, case-insensitive duplicate-name protection (`409`), clean `400`/`404` responses, and JSON error responses for unknown routes or malformed request bodies.
- **Responsive, dependency-light UI** — simple cards, forms, tabs, empty states and status messages.

---

## Technologies Used

| Layer | Technologies |
|---|---|
| **Database** | MongoDB, Mongoose |
| **Backend** | Node.js, Express 5, CORS, dotenv, Nodemon |
| **Frontend** | Vanilla JavaScript (ES modules), Vite, Axios, HTML, CSS |
| **Architecture** | REST API with routes → controllers → Mongoose models; frontend communicates through a small Axios service layer |

> The current UI is built with lightweight plain-JavaScript component modules (`ItemForm`, `ItemList`) rather than React. There is no React dependency in `frontend/package.json`.

---

## Architecture

### Folder structure

```text
home_inventory/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection helper
│   ├── constants/
│   │   └── categories.js          # The 10 allowed item categories
│   ├── controllers/
│   │   └── itemController.js      # Create/list/get/update/delete, status & stock logic
│   ├── middleware/
│   │   └── errorHandler.js        # 404 handler, validation/cast/duplicate/JSON error handling
│   ├── models/
│   │   ├── Item.js                # Item schema, enum/date validation, case-insensitive unique name index
│   │   └── StockLog.js            # Stock change history entries
│   ├── routes/
│   │   └── itemRoutes.js          # /api/items endpoints (finished/low-stock before /:id)
│   ├── utils/
│   │   └── itemStatus.js          # Expiry-status calculation helper
│   ├── server.js                  # Express app entry point
│   ├── package.json
│   └── .env                       # Local environment variables (not committed)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ItemForm.js        # Add/edit form with validation and error messages
│   │   │   └── ItemList.js        # Item cards with expiry/stock badges and actions
│   │   ├── constants/
│   │   │   └── categories.js      # Category dropdown/filter options (mirrors backend)
│   │   ├── services/
│   │   │   └── api.js             # Axios API calls
│   │   ├── utils/
│   │   │   └── itemStatus.js      # Frontend date/expiry/stock badge helpers
│   │   ├── main.js                # App state, search, tabs, category filter, event wiring
│   │   └── style.css              # Styling
│   ├── index.html
│   ├── vite.config.js             # Dev proxy for /api -> backend port
│   └── package.json
└── README.md
```

### Request flow

```text
Browser UI (Vite + Vanilla JS, or React if migrated)
        │  Axios request from src/services/api.js
        ▼
Express Router (backend/routes/itemRoutes.js)
        ▼
Controller (backend/controllers/itemController.js)
        ▼
Mongoose Model (backend/models/Item.js / StockLog.js)
        ▼
MongoDB
        │
        └── response/errors flow back through middleware/errorHandler.js to the UI
```

The Vite dev server proxies `/api` requests to the backend port so local development works without extra CORS configuration (CORS is also enabled on the backend).

---

## Setup and Installation

### Prerequisites

- Node.js and npm
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd home_inventory
```

### 2. Install backend dependencies and create `.env`

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/home_inventory
```

Use your own MongoDB Atlas URI instead if you are not running MongoDB locally.

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

---

## How to Run

Open two terminals from the project root.

**Terminal 1 — backend:**

```bash
cd backend
npx nodemon server.js
# or without nodemon:
# node server.js
```

- Backend runs at **http://localhost:5000** (or whatever `PORT` is set in `backend/.env`).

**Terminal 2 — frontend:**

```bash
cd frontend
npm run dev
```

- Frontend runs at **http://localhost:5173**.
- Vite proxies `/api` to the backend port read from `backend/.env` (falls back to `5000`).
- Production build: `npm run build`, then `npm run preview`.

---

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/items` | List items; supports `?category=...` and `?status=fresh\|expiring-soon\|expired\|no-expiry` |
| `POST` | `/api/items` | Create an item |
| `GET` | `/api/items/search?itemName=...` | Find an item by exact name |
| `GET` | `/api/items/finished` | Items with quantity `0` |
| `GET` | `/api/items/low-stock` | Items with `quantity <= minQuantity` |
| `GET` | `/api/items/:id` | Get one item |
| `PUT` / `PATCH` | `/api/items/:id` | Update an item (validated, duplicate-name safe) |
| `DELETE` | `/api/items/:id` | Delete an item |
| `PATCH` | `/api/items/:id/stock` | Add/subtract stock (`{ change, reason }`) and log it |

---

## Screenshots and Demo

No screenshots or demo recording are currently stored in the repository. To complete this section, capture 3–5 screenshots of the running app and place them in `docs/screenshots/`:

| Suggested screenshot | File to add | What it shows |
|---|---|---|
| Inventory list | `docs/screenshots/inventory-list.png` | Items with quantity and Fresh / Expired / Low stock badges |
| Add item form | `docs/screenshots/add-item-form.png` | Category dropdown, quantity/unit, minimum quantity and dates |
| Category filter + tabs | `docs/screenshots/filters.png` | All / Finished / Expiring tabs with category filter |
| Edit / validation errors | `docs/screenshots/edit-validation.png` | Editing an item and inline error messages |
| Delete confirmation | `docs/screenshots/delete-item.png` | Delete confirmation and successful removal |

Then add them here, for example:

```markdown
![Inventory list](docs/screenshots/inventory-list.png)
```

**Demo link:** _Add a YouTube/Loom link here if you record a walkthrough._

---

## AI Development Experience

Using Code0 was easy and kept the work moving quickly. Code0 maintains a graph of the project's context — files, models, routes, controllers, frontend services and task plans — so a short prompt was enough to generate changes that fit the existing codebase. I did not have to repeatedly paste files or re-explain how `Item`, `itemRoutes`, `itemController`, the Axios service or the category constants relate to each other. I stayed in control by reviewing every diff, running the backend and frontend, executing the 44-case API test checklist, and deciding the final behavior (optional category on the API, consistent `400` validation responses, `409` duplicates, route ordering for `/finished` and `/low-stock`). Code0 handled the repetitive multi-file and boilerplate work while I verified correctness and cleaned up test data.

### Code0 Tasks

1. **Creating the database model**
   - **Task:** Create `backend/models/Item.js` with fields `name`, `category`, `quantity`, `unit`, `minQuantity`, `boughtOn`, `expiresOn`, plus date validation and timestamps.
   - **Prompt:** _"Create models/Item.js in the backend repository with fields: name (required, trimmed), category, quantity (required, min 0), unit (enum: kg, g, litre, ml, pcs, pack), minQuantity (default 1), boughtOn, expiresOn. Add validation: expiresOn must not be before boughtOn. Set timestamps: true."_
   - **How it helped:** Generated the schema, enum constraints, defaults, timestamps and the `pre('validate')` expiry-order hook in one step, with graph context keeping it aligned with the controller and routes.
   - **What I verified:** Tested create/validation cases — missing name, whitespace name, negative/text quantity, invalid unit, invalid date, expiry before bought date, trimmed names and quantity `0`.
   - **What I changed:** `backend/models/Item.js` (later extended with category enum and a case-insensitive unique name index) and `backend/models/StockLog.js` for stock history.
   - **Outcome:** All create/validation tests pass, including the `400` cases and `201` for quantity `0`.

2. **Generating test cases**
   - **Task:** Produce a comprehensive API test checklist covering create, list, get-by-id, update, delete, finished/low-stock routes and general error handling, then run it and fix failures.
   - **Prompt:** _"Create and run test cases for POST/GET/PUT/DELETE /api/items covering validation, duplicate names, expiry status/filtering, finished and low-stock lists, route ordering, malformed JSON and error handling."_
   - **How it helped:** Code0 used the graph of routes, controllers, models and error middleware to generate 44 targeted cases and turn the failures into concrete fixes across multiple files.
   - **What I verified:** Ran all 44 cases against the live backend, including invalid IDs, duplicate names in different cases, expiry filtering, PUT updates with validators, delete-twice behavior and malformed JSON. Confirmed test data was cleaned up afterward.
   - **What I changed:** `backend/controllers/itemController.js`, `backend/routes/itemRoutes.js`, `backend/models/Item.js` and `backend/middleware/errorHandler.js`.
   - **Outcome:** Initially 20 passed / 23 failed / 1 skipped; after fixes **43 passed, 0 failed** (the one skipped case requires an empty database and was checked non-destructively via an empty category filter).

3. **Creating the frontend**
   - **Task:** Build a simple frontend in the `frontend/` folder for the existing backend API, including item CRUD, expiry badges, category dropdown/filter and tabs.
   - **Prompt:** _"Create a simple frontend in the frontend folder using Axios: an item form with category dropdown and error messages, an item list with expiry badges and delete/edit actions, and All / Finished / Expiring tabs with category filtering."_
   - **How it helped:** With context of the backend routes and response shapes, Code0 generated the component structure, Axios service, status helpers and styling consistently in one pass.
   - **What I verified:** Installed dependencies, ran `npm run build`, checked the Vite proxy against the running backend, and manually reviewed form validation, edit mode, delete confirmation, category filtering and stock +/- behavior.
   - **What I changed:** Added/updated files under `frontend/src/` (`components/ItemForm.js`, `components/ItemList.js`, `services/api.js`, `utils/itemStatus.js`, `constants/categories.js`, `main.js`, `style.css`), `frontend/index.html`, `frontend/vite.config.js` and `frontend/package.json`.
   - **Outcome:** A working responsive frontend with CRUD, expiry/stock badges, search, tabs, category filter and clear success/error messages.

4. **Refactoring backend error handling**
   - **Task:** Route all controller errors through the shared error middleware instead of duplicating inline `res.status(500)` responses.
   - **Prompt:** From the Code0 task log: replace inline catch-block `res.status(500).json(...)` responses in all item controller handlers with `next(error)` and add the `next` parameter.
   - **How it helped:** Code0 identified every handler and updated signatures and catch blocks consistently across the file.
   - **What I verified:** Confirmed invalid IDs return `400`, missing items return `404`, validation errors return `400`, duplicates return `409`, and malformed JSON returns `400`.
   - **What I changed:** `backend/controllers/itemController.js` and `backend/middleware/errorHandler.js`.
   - **Outcome:** Centralized, consistent JSON error responses with no server crashes.

5. **Adding stock tracking**
   - **Task:** Create `StockLog` and add `PATCH /api/items/:id/stock` to adjust quantity with a reason and reject negative stock.
   - **Prompt:** From the Code0 task log: create `backend/models/StockLog.js` with `itemId`, `change`, `reason` (`bought`/`used`/`wasted`) and `date`, and implement the stock endpoint in the controller and routes.
   - **How it helped:** Code0 generated the model, controller handler and route together, matching existing conventions in the codebase.
   - **What I verified:** Checked the endpoint responds (`item not found` for unknown IDs), negative quantities are rejected, and the frontend +/- buttons update quantities through it.
   - **What I changed:** `backend/models/StockLog.js`, `backend/controllers/itemController.js`, `backend/routes/itemRoutes.js` and `frontend/src/main.js`.
   - **Outcome:** Quantity adjustments are validated and recorded as stock log entries.
