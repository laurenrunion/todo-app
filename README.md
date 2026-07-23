# Todo Monorepo

A simple todo app split into two services:

- **`/api`** — Python Flask REST API with CRUD endpoints (in-memory store).
- **`/frontend`** — Vanilla HTML/JS UI served by Express.js.

The frontend calls the API at `http://localhost:5000`.

```
.
├── api/         # Flask REST API
└── frontend/    # Express-served vanilla HTML/JS UI
```

## Prerequisites

- Python 3.9+
- Node.js 18+

## Running

Run each service in its own terminal.

### 1. API (Flask)

```bash
cd api
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The API runs at **http://localhost:5000**.

### 2. Frontend (Express)

```bash
cd frontend
npm install
npm start
```

The UI runs at **http://localhost:3000**. Open it in your browser.

> Start the API first (or start it any time) — the UI shows an error banner until the API is reachable, and recovers on the next action or page refresh.

## API Endpoints

Base URL: `http://localhost:5000`

| Method   | Path          | Description         | Body                                    |
| -------- | ------------- | ------------------- | --------------------------------------- |
| `GET`    | `/todos`      | List all todos      | —                                       |
| `GET`    | `/todos/:id`  | Get a single todo   | —                                       |
| `POST`   | `/todos`      | Create a todo       | `{ "title": "...", "completed": false }` |
| `PUT`    | `/todos/:id`  | Update a todo       | `{ "title": "...", "completed": true }` |
| `DELETE` | `/todos/:id`  | Delete a todo       | —                                       |

A todo looks like:

```json
{ "id": 1, "title": "Buy milk", "completed": false }
```

### Quick check with curl

```bash
curl -X POST http://localhost:5000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Try the API"}'

curl http://localhost:5000/todos
```

## Notes

- The API uses an in-memory list, so todos reset when the API restarts.
- CORS is enabled on the API so the browser can call it from the frontend origin.
