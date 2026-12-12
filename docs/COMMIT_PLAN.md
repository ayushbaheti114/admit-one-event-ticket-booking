# Suggested TDD commit plan (Red -> Green -> Refactor)

The assessment checks your **commit history**. A zip cannot carry that history for you, so recreate
it honestly while you re-build / walk through the code. Each step: commit the failing test first
(RED), then the minimum code (GREEN), then tidy (REFACTOR).

| # | Commit message | What |
|---|----------------|------|
| 1 | `chore: scaffold FastAPI project, pytest config` | folders, requirements, pytest.ini |
| 2 | `test: add failing tests for password hashing and JWT` | RED - `tests/test_security.py` |
| 3 | `feat: implement security helpers` | GREEN - `app/security.py` |
| 4 | `test: registration and login endpoints (red)` | `tests/test_auth.py` |
| 5 | `feat: user model, auth service and routes (green)` | models, auth_service, routers/auth |
| 6 | `refactor: extract deps for current user / admin guard` | `app/deps.py` |
| 7 | `test: admin event CRUD + unique event code (red)` | `tests/test_events.py` |
| 8 | `feat: event model, service and routes (green)` | |
| 9 | `test: search by name/venue/category/date/price (red)` | `tests/test_search.py` |
| 10 | `feat: event search (green)` | |
| 11 | `test: booking rules - ticket count, sold out, past events (red)` | `tests/test_booking.py` |
| 12 | `feat: booking service with atomic seat decrement (green)` | |
| 13 | `test: cancellation rules (red)` / `feat: cancel booking (green)` | `tests/test_cancellation.py` |
| 14 | `test: add-seats (red)` / `feat: add-seats (green)` | `tests/test_add_seats.py` |
| 15 | `refactor: consistent error envelope` | `app/errors.py`, handlers |
| 16 | `feat(frontend): scaffold Vite + React + Tailwind` | |
| 17 | `test(frontend): TicketCard / BookModal (red)` -> `feat(frontend): ... (green)` | |
| 18 | `feat(frontend): events dashboard, filters, my bookings, admin` | |
| 19 | `docs: README, test report, screenshots` | |

## AI co-author trailer (required on every commit where AI helped)

```
git commit -m "feat: implement booking service

Used an AI assistant to draft the service, then reviewed and adjusted
the seat-locking logic myself.

Co-authored-by: Claude <noreply@anthropic.com>"
```
