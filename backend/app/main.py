from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
from app.routers import ai, analytics, items, tmdb

Base.metadata.create_all(bind=engine)

app = FastAPI(title="MovieMate API", version="1.0.0")

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(items.router)
app.include_router(tmdb.router)
app.include_router(analytics.router)
app.include_router(ai.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
