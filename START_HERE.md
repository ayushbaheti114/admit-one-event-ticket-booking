# Start the Event Ticket Booking System

You need Python 3.11+ and Node.js 20+ (with npm). Start the backend and frontend in separate terminals.

## Terminal 1 — Backend

```bash
cd backend
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements-dev.txt
python -m app.seed
python -m uvicorn app.main:create_app --factory --reload --host 127.0.0.1 --port 8000
```

Check the API at http://127.0.0.1:8000/api/health and the interactive docs at http://127.0.0.1:8000/docs.

## Terminal 2 — Frontend

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

## Demo accounts

- Admin: `admin@admitone.dev` / `Admin@12345`
- User: `demo@admitone.dev` / `Demo@12345`

## Run tests

```bash
# Backend (from backend/, with its virtual environment active)
pytest -q

# Frontend (from frontend/, after npm ci)
npm test
npm run build
```

If the frontend reports `vite: not found` or `vitest: not found`, its npm dependencies have not been installed; run `npm ci` from the `frontend` directory with internet access.
