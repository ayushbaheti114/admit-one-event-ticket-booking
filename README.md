# Admit One - Event Ticket Booking System

A full-stack event ticketing app: browse upcoming events, search and filter, book a chosen number of
tickets, cancel before the event starts, and (for admins) manage events and seats.

- **Backend:** Python 3.11+ / FastAPI / SQLAlchemy 2 / SQLite (file database), JWT auth, pytest
- **Frontend:** React 18 + Vite + Tailwind CSS 3 + React Router, Vitest + Testing Library
- **Design:** every event is a ticket with a category-coloured poster and a tear-off date stub (blue/yellow motif). Dark hero with live stats, sort, loading skeletons, a confirmation ticket with barcode after booking, tabbed My Bookings, admin stats, one-click demo logins.

## Features

| Area | What you get |
|------|--------------|
| Auth | Register / login, JWT bearer tokens, admin role set by `ADMIN_EMAILS` (never self-assigned) |
| Events | Admin create / update / delete, unique event code (case-insensitive), upcoming list soonest-first |
| Search | name, venue, category, date range, price range (all combinable) |
| Booking | `{ "tickets": n }` - whole number >= 1 and <= seats left, past events blocked, price snapshot stored, atomic seat decrement (no overselling) |
| Cancel | Owner only, before event start, seats returned, cannot cancel twice |
| Admin | Add / edit / delete events, add seats |
| Errors | One envelope everywhere: `{"error": {"code": "...", "message": "..."}}` |

## Run locally

**Important:** Start the backend and frontend in two separate terminal windows. Keep both terminals open while using the app. Run backend commands from `backend/` and frontend commands from `frontend/`.

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements-dev.txt
cp .env.example .env            # optional; sensible dev defaults exist
python -m app.seed              # demo admin, demo user, 10 sample events
python -m uvicorn app.main:create_app --factory --reload --host 127.0.0.1 --port 8000
```
API docs: http://localhost:8000/docs

Demo logins (after seeding):
- Admin: `admin@admitone.dev` / `Admin@12345`
- User: `demo@admitone.dev` / `Demo@12345`

To make another account an admin, add its email to `ADMIN_EMAILS` **before** that person registers.

### Frontend
```bash
cd frontend
npm ci                 # installs the exact versions in package-lock.json
npm run dev                     # http://localhost:5173 (proxies /api to :8000)
```
Set `VITE_API_URL` (e.g. `https://api.example.com`) when deploying the frontend separately. It accepts either the API origin or an origin ending in `/api`.

## Tests

```bash
cd backend  && pytest --cov=app --cov-report=term-missing
cd frontend && npm test
```

### Test report (latest run)
- Backend: **96 passed**, **97% coverage** - see `docs/backend-test-output.txt` and `docs/backend-junit.xml`
- Frontend: **13 passed** - see `docs/frontend-test-output.txt`

## API summary

| Method | Path | Access |
|--------|------|--------|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | user |
| POST | `/api/events` | admin |
| GET | `/api/events` | user (upcoming) |
| GET | `/api/events/search?name&venue&category&date_from&date_to&min_price&max_price&include_past` | user |
| GET | `/api/events/{id}` | user |
| PUT / DELETE | `/api/events/{id}` | admin |
| POST | `/api/events/{id}/book` `{ "tickets": 2 }` | user |
| POST | `/api/events/{id}/add-seats` `{ "seats": 50 }` | admin |
| GET | `/api/bookings/me` | user |
| POST | `/api/bookings/{id}/cancel` | booking owner |

## Design decisions
- **Layers:** routers (HTTP only) -> services (business rules) -> models. Auth, events and bookings each have their own service (single responsibility).
- **No overselling:** seats are decremented with a conditional `UPDATE ... WHERE seats_available >= n`, so concurrent requests can't both take the last seats.
- **Dates:** stored as UTC, returned as timezone-aware ISO strings; the UI shows local time.
- **Deleting events:** blocked while confirmed bookings exist (avoids silently destroying customer data).
- **Seat edits:** `PUT` can't change seat counts; use `add-seats` (keeps `total_seats` and `seats_available` consistent).
- **Schema:** created automatically on start (`create_all`). Add Alembic if you need migrations.
- **Prices** are stored as floats rounded to 2 decimals; switch to integer minor units for real payments.

## Screenshots
_Add yours in `screenshots/` and link them here before submitting._

## My AI Usage
> **Edit this section so it matches what you actually did - the interviewers will ask about it.**

- **Tools used:** Claude (Anthropic) - _add any others, e.g. Copilot, ChatGPT_.
- **How I used them:** _e.g._ Claude drafted the initial FastAPI project structure, the test suites and the React components from the assessment brief; I reviewed every file, ran the suites, and adjusted ... _(list your own changes)_.
- **Reflection:** _What AI sped up, what it got wrong, what you verified or changed by hand, and what you learned._
- Full chat history is in `prompts/`.

## Troubleshooting

- `Can't reach the server`: start the backend first and confirm `http://127.0.0.1:8000/api/health` returns `{'status':'ok'}`.
- `ModuleNotFoundError` in the backend: activate the backend virtual environment and run `pip install -r requirements-dev.txt` again.
- `vite: not found` or `vitest: not found`: from `frontend/`, run `npm ci` (requires internet access to the npm registry), then retry the command.
- If demo login fails, run `python -m app.seed` from `backend/` and use the demo credentials listed above.
- If you change the backend port, update the Vite proxy in `frontend/vite.config.js` to match.
