import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app

SQLALCHEMY_DATABASE_URL = "sqlite://"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_crud_and_episode_progress():
    create_resp = client.post(
        "/api/items",
        json={
            "title": "Severance",
            "director": "Dan Erickson",
            "media_type": "tv_show",
            "genre": "Sci-Fi",
            "platform": "Apple TV+",
            "status": "watching",
            "episodes_watched": 2,
            "total_episodes": 10,
        },
    )
    assert create_resp.status_code == 201
    item_id = create_resp.json()["id"]

    patch_resp = client.patch(
        f"/api/items/{item_id}",
        json={"episodes_watched": 5, "rating": 5, "review": "Brilliant"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["episodes_watched"] == 5
    assert patch_resp.json()["rating"] == 5

    invalid_resp = client.patch(f"/api/items/{item_id}", json={"episodes_watched": 99})
    assert invalid_resp.status_code == 422

    list_resp = client.get("/api/items?platform=Apple+TV%2B&status=watching")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    analytics_resp = client.get("/api/analytics")
    assert analytics_resp.status_code == 200
    data = analytics_resp.json()
    assert data["totals"]["total_items"] == 1
    assert len(data["completion_estimates"]) == 1
    assert data["completion_estimates"][0]["episodes_left"] == 5

    del_resp = client.delete(f"/api/items/{item_id}")
    assert del_resp.status_code == 204


def test_tmdb_and_ai_fallbacks():
    tmdb_resp = client.get("/api/tmdb/search?q=Severance")
    assert tmdb_resp.status_code == 200
    assert tmdb_resp.json()["source"] in ("tmdb", "fallback")

    rec_resp = client.post("/api/ai/recommend")
    assert rec_resp.status_code == 200
    assert len(rec_resp.json()["recommendations"]) == 3

    rev_resp = client.post(
        "/api/ai/review",
        json={
            "title": "Dune: Part Two",
            "media_type": "movie",
            "rating": 5,
            "notes": "incredible visuals and score",
        },
    )
    assert rev_resp.status_code == 200
    assert "Dune: Part Two" in rev_resp.json()["review"]
