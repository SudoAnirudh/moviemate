from fastapi import APIRouter, Query
from app.schemas import TmdbSearchResponse
from app.services.tmdb_service import search_tmdb

router = APIRouter(prefix="/api/tmdb", tags=["tmdb"])


@router.get("/search", response_model=TmdbSearchResponse)
async def tmdb_search(q: str = Query(default="", min_length=0)):
    return await search_tmdb(q)
