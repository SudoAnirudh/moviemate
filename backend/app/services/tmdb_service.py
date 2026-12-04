from typing import Optional
import httpx
from app.config import settings
from app.schemas import TmdbSearchResponse, TmdbSearchResult

TMDB_BASE = "https://api.themoviedb.org/3"
TMDB_IMG_BASE = "https://image.tmdb.org/t/p/w342"


async def search_tmdb(query: str) -> TmdbSearchResponse:
    api_key = settings.tmdb_api_key.strip()
    if not api_key or not query.strip():
        return TmdbSearchResponse(source="fallback", results=[])

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(
                f"{TMDB_BASE}/search/multi",
                params={"api_key": api_key, "query": query.strip(), "include_adult": "false"},
            )
            resp.raise_for_status()
            data = resp.json()

            results: list[TmdbSearchResult] = []
            for raw in data.get("results", []):
                mtype = raw.get("media_type")
                if mtype not in ("movie", "tv"):
                    continue
                tmdb_id = raw.get("id")
                title = raw.get("title") or raw.get("name") or "Untitled"
                poster_path = raw.get("poster_path")
                poster_url: Optional[str] = f"{TMDB_IMG_BASE}{poster_path}" if poster_path else None

                director = "Unknown"
                genre = "Drama"
                total_episodes = 1

                if mtype == "movie":
                    detail_resp = await client.get(
                        f"{TMDB_BASE}/movie/{tmdb_id}",
                        params={"api_key": api_key, "append_to_response": "credits"},
                    )
                    if detail_resp.status_code == 200:
                        detail = detail_resp.json()
                        genres = detail.get("genres") or []
                        if genres:
                            genre = genres[0].get("name", "Drama")
                        crew = (detail.get("credits") or {}).get("crew") or []
                        directors = [c["name"] for c in crew if c.get("job") == "Director"]
                        if directors:
                            director = directors[0]
                else:
                    detail_resp = await client.get(
                        f"{TMDB_BASE}/tv/{tmdb_id}",
                        params={"api_key": api_key},
                    )
                    if detail_resp.status_code == 200:
                        detail = detail_resp.json()
                        genres = detail.get("genres") or []
                        if genres:
                            genre = genres[0].get("name", "Drama")
                        creators = detail.get("created_by") or []
                        if creators:
                            director = creators[0].get("name", "Unknown")
                        total_episodes = max(1, int(detail.get("number_of_episodes") or 1))

                results.append(
                    TmdbSearchResult(
                        tmdb_id=tmdb_id,
                        title=title,
                        director=director,
                        media_type="movie" if mtype == "movie" else "tv_show",
                        genre=genre,
                        total_episodes=total_episodes,
                        poster_url=poster_url,
                    )
                )
                if len(results) >= 5:
                    break

            return TmdbSearchResponse(source="tmdb", results=results)
    except Exception:
        return TmdbSearchResponse(source="fallback", results=[])
