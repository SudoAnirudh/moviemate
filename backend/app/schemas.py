from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, model_validator

MediaType = Literal["movie", "tv_show"]
MediaStatus = Literal["watching", "completed", "wishlist"]


class MediaItemBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    director: str = Field(..., min_length=1, max_length=150)
    media_type: MediaType = "movie"
    genre: str = Field(..., min_length=1, max_length=100)
    platform: str = Field(..., min_length=1, max_length=80)
    status: MediaStatus = "wishlist"
    episodes_watched: int = Field(default=0, ge=0)
    total_episodes: int = Field(default=1, ge=1)
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    notes: Optional[str] = None
    review: Optional[str] = None
    poster_url: Optional[str] = Field(default=None, max_length=500)
    tmdb_id: Optional[int] = None


class MediaItemCreate(MediaItemBase):
    @model_validator(mode="after")
    def validate_episodes(self):
        if self.media_type == "movie":
            self.total_episodes = 1
            self.episodes_watched = 1 if self.status == "completed" else 0
        if self.episodes_watched > self.total_episodes:
            raise ValueError("episodes_watched cannot exceed total_episodes")
        return self


class MediaItemUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    director: Optional[str] = Field(default=None, min_length=1, max_length=150)
    media_type: Optional[MediaType] = None
    genre: Optional[str] = Field(default=None, min_length=1, max_length=100)
    platform: Optional[str] = Field(default=None, min_length=1, max_length=80)
    status: Optional[MediaStatus] = None
    episodes_watched: Optional[int] = Field(default=None, ge=0)
    total_episodes: Optional[int] = Field(default=None, ge=1)
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    notes: Optional[str] = None
    review: Optional[str] = None
    poster_url: Optional[str] = Field(default=None, max_length=500)
    tmdb_id: Optional[int] = None


class MediaItemResponse(MediaItemBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TmdbSearchResult(BaseModel):
    tmdb_id: int
    title: str
    director: str
    media_type: MediaType
    genre: str
    total_episodes: int
    poster_url: Optional[str] = None


class TmdbSearchResponse(BaseModel):
    source: Literal["tmdb", "fallback"]
    results: list[TmdbSearchResult]


class AiRecommendItem(BaseModel):
    title: str
    director: str
    media_type: MediaType
    genre: str
    platform: str
    total_episodes: int
    reason: str


class AiRecommendResponse(BaseModel):
    source: Literal["llm", "fallback"]
    recommendations: list[AiRecommendItem]


class AiReviewRequest(BaseModel):
    title: str = Field(..., min_length=1)
    media_type: MediaType = "movie"
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    notes: str = Field(..., min_length=1)


class AiReviewResponse(BaseModel):
    source: Literal["llm", "fallback"]
    review: str
