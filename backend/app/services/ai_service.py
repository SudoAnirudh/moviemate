import json
import re
import httpx
from app.config import settings
from app.models import MediaItem
from app.schemas import AiRecommendItem, AiRecommendResponse, AiReviewRequest, AiReviewResponse

CURATED_CATALOG = [
    {"title": "Dark", "director": "Baran bo Odar", "media_type": "tv_show", "genre": "Sci-Fi", "platform": "Netflix", "total_episodes": 26},
    {"title": "Andor", "director": "Tony Gilroy", "media_type": "tv_show", "genre": "Sci-Fi", "platform": "JioHotstar", "total_episodes": 24},
    {"title": "Ex Machina", "director": "Alex Garland", "media_type": "movie", "genre": "Sci-Fi", "platform": "Prime Video", "total_episodes": 1},
    {"title": "Succession", "director": "Jesse Armstrong", "media_type": "tv_show", "genre": "Drama", "platform": "JioHotstar", "total_episodes": 39},
    {"title": "Mindhunter", "director": "Joe Penhall", "media_type": "tv_show", "genre": "Thriller", "platform": "Netflix", "total_episodes": 19},
    {"title": "Prisoners", "director": "Denis Villeneuve", "media_type": "movie", "genre": "Thriller", "platform": "Prime Video", "total_episodes": 1},
    {"title": "Shogun", "director": "Rachel Kondo", "media_type": "tv_show", "genre": "Drama", "platform": "JioHotstar", "total_episodes": 10},
    {"title": "Silo", "director": "Graham Yost", "media_type": "tv_show", "genre": "Sci-Fi", "platform": "Apple TV+", "total_episodes": 20},
    {"title": "The Bear", "director": "Christopher Storer", "media_type": "tv_show", "genre": "Comedy", "platform": "JioHotstar", "total_episodes": 28},
    {"title": "Arrival", "director": "Denis Villeneuve", "media_type": "movie", "genre": "Sci-Fi", "platform": "Prime Video", "total_episodes": 1},
]


async def _call_gemini(prompt: str) -> str | None:
    api_key = settings.llm_api_key.strip()
    if not api_key:
        return None
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception:
        return None


async def generate_recommendations(items: list[MediaItem]) -> AiRecommendResponse:
    existing_titles = {i.title.strip().lower() for i in items}
    favorites = [
        {"title": i.title, "genre": i.genre, "director": i.director, "rating": i.rating}
        for i in items
        if (i.rating or 0) >= 4 or i.status == "completed"
    ]

    if settings.llm_api_key.strip() and favorites:
        prompt = (
            "Given this user's favorite movies/shows: "
            + json.dumps(favorites)
            + ". Recommend exactly 3 movies or TV shows NOT in this list: "
            + json.dumps(list(existing_titles))
            + '. Return strict JSON array with keys: title, director, media_type ("movie" or "tv_show"), genre, platform, total_episodes (int), reason (1 short sentence).'
        )
        raw = await _call_gemini(prompt)
        if raw:
            match = re.search(r"\[.*\]", raw, re.DOTALL)
            if match:
                try:
                    parsed = json.loads(match.group(0))
                    recs = [AiRecommendItem(**entry) for entry in parsed[:3]]
                    if recs:
                        return AiRecommendResponse(source="llm", recommendations=recs)
                except Exception:
                    pass

    genre_scores: dict[str, int] = {}
    for item in items:
        weight = (item.rating or 3) if item.status == "completed" else 2
        g = item.genre.strip().lower()
        genre_scores[g] = genre_scores.get(g, 0) + weight

    candidates = [c for c in CURATED_CATALOG if c["title"].lower() not in existing_titles]
    candidates.sort(key=lambda c: genre_scores.get(c["genre"].lower(), 0), reverse=True)

    recs: list[AiRecommendItem] = []
    for c in candidates[:3]:
        top_genre = c["genre"]
        recs.append(
            AiRecommendItem(
                **c,
                reason=f"Recommended based on your affinity for {top_genre} titles in your collection.",
            )
        )
    return AiRecommendResponse(source="fallback", recommendations=recs)


async def generate_short_review(req: AiReviewRequest) -> AiReviewResponse:
    if settings.llm_api_key.strip():
        prompt = (
            f"Write a concise 2-3 sentence review for the {req.media_type} '{req.title}' "
            f"(rated {req.rating}/5 if provided) based strictly on these user notes: {req.notes}. "
            "Keep the tone natural and grounded."
        )
        raw = await _call_gemini(prompt)
        if raw and raw.strip():
            return AiReviewResponse(source="llm", review=raw.strip())

    cleaned_notes = req.notes.strip().rstrip(".")
    rating_phrase = f" Rated {req.rating}/5." if req.rating else ""
    kind = "series" if req.media_type == "tv_show" else "film"
    review = f"{req.title} stands out as a memorable {kind}: {cleaned_notes}.{rating_phrase}"
    return AiReviewResponse(source="fallback", review=review)
