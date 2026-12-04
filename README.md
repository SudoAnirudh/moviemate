# MovieMate

Personal movie and TV show collection tracker built with **FastAPI**, **SQLite**, and **React (Vite + Tailwind CSS)** for the SayOne Technologies Full Stack assessment.

## Features

- **Collection Management:** Add, edit, and delete movies and TV shows with title, director/creator, genre, streaming platform, and status (`watching`, `completed`, `wishlist`).
- **TV Episode Progress:** Visual progress bars with one-click `+1 Ep` increment and automatic completion when `episodes_watched == total_episodes`.
- **Ratings & Reviews:** 1 to 5 star rating and full review editor per title.
- **Multi-Facet Filtering & Sorting:** Search by title/director, filter by status, platform, and genre, and sort by recently updated, rating, or title.
- **TMDB Auto-Fill:** Optional integration with TMDB v3 search to pre-populate metadata and posters, with graceful manual fallback.
- **AI Features:**
  - Personalized recommendations based on completed and high-rated titles (`POST /api/ai/recommend`).
  - Short review drafting from user bullet notes (`POST /api/ai/review`).
  - Estimated completion time for active TV shows based on recent watch pace (`GET /api/analytics`).
- **Weekly Watch-Time Chart:** Interactive Recharts bar chart tracking minutes watched over the past 6 weeks.

## Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Tailwind CSS, Recharts, Lucide Icons
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy 2, Pydantic v2, HTTPX
- **Database:** SQLite (`moviemate.db`)

## Setup Steps

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python3 seed.py
uvicorn app.main:app --reload --port 8000
```

Run backend tests:

```bash
cd backend
pytest -v
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies all `/api/*` requests to `http://localhost:8000`.

## Environment Variables (`backend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | No | Defaults to `sqlite:///./moviemate.db` |
| `TMDB_API_KEY` | No | TMDB v3 API key for metadata autofill (falls back to manual entry if empty) |
| `LLM_API_KEY` | No | Gemini API key for AI recommendations and review drafting (uses deterministic fallback if empty) |
| `CORS_ORIGINS` | No | Defaults to `http://localhost:5173` |
