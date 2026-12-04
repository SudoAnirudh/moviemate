from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import MediaItem
from app.schemas import AiRecommendResponse, AiReviewRequest, AiReviewResponse
from app.services.ai_service import generate_recommendations, generate_short_review

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/recommend", response_model=AiRecommendResponse)
async def recommend_titles(db: Session = Depends(get_db)):
    items = db.query(MediaItem).all()
    return await generate_recommendations(items)


@router.post("/review", response_model=AiReviewResponse)
async def draft_review(payload: AiReviewRequest):
    return await generate_short_review(payload)
