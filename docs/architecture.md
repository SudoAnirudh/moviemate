# MovieMate Architecture

## System Overview

MovieMate is structured as a decoupled two-tier monolith inside a single repository:
- `frontend/`: React 18 SPA served by Vite (`:5173`), communicating with the backend via `/api/*`.
- `backend/`: FastAPI application (`:8000`) backed by SQLite (`moviemate.db`) via SQLAlchemy 2.

## Database Schema

1. **`media_items`**: Stores movies and TV shows (`id`, `title`, `director`, `media_type`, `genre`, `platform`, `status`, `episodes_watched`, `total_episodes`, `rating`, `notes`, `review`, `poster_url`, `tmdb_id`, `created_at`, `updated_at`).
2. **`watch_logs`**: Stores watch activity deltas (`id`, `media_item_id`, `episodes_delta`, `minutes_watched`, `logged_at`). Automatically populated whenever `episodes_watched` increases or a movie is marked `completed`.

## API Endpoints

- `GET /api/health` — Service health check
- `GET /api/items` — List, search, filter (`status`, `platform`, `genre`, `media_type`), and sort (`updated_at`, `rating`, `title`)
- `POST /api/items` — Create item
- `GET /api/items/{id}` — Retrieve item details
- `PATCH /api/items/{id}` — Update progress, status, rating, or review (logs watch delta)
- `DELETE /api/items/{id}` — Delete item
- `GET /api/tmdb/search?q=` — Search TMDB v3 or return fallback signal
- `GET /api/analytics` — Totals, 6-week watch-time buckets, platform breakdown, and TV completion estimates
- `POST /api/ai/recommend` — 3 tailored recommendations from watch history
- `POST /api/ai/review` — Draft concise review from rough user notes

## Graceful Fallback Design

Both `tmdb_service.py` and `ai_service.py` degrade cleanly when external API keys are absent or unreachable. TMDB search returns `{"source": "fallback", "results": []}`, and AI endpoints run a local genre-affinity scorer and template formatter so the application remains 100% functional offline.
