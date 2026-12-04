from typing import Literal, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import MediaItem, WatchLog
from app.schemas import MediaItemCreate, MediaItemResponse, MediaItemUpdate, MediaStatus, MediaType

router = APIRouter(prefix="/api/items", tags=["items"])


@router.get("", response_model=list[MediaItemResponse])
def list_items(
    search: Optional[str] = Query(default=None),
    status_filter: Optional[MediaStatus] = Query(default=None, alias="status"),
    platform: Optional[str] = Query(default=None),
    genre: Optional[str] = Query(default=None),
    media_type: Optional[MediaType] = Query(default=None),
    sort: Literal["updated_at", "rating", "title"] = Query(default="updated_at"),
    order: Literal["asc", "desc"] = Query(default="desc"),
    db: Session = Depends(get_db),
):
    q = db.query(MediaItem)
    if search and search.strip():
        term = f"%{search.strip()}%"
        q = q.filter((MediaItem.title.ilike(term)) | (MediaItem.director.ilike(term)))
    if status_filter:
        q = q.filter(MediaItem.status == status_filter)
    if platform and platform.strip():
        q = q.filter(MediaItem.platform.ilike(platform.strip()))
    if genre and genre.strip():
        q = q.filter(MediaItem.genre.ilike(genre.strip()))
    if media_type:
        q = q.filter(MediaItem.media_type == media_type)

    sort_col = {
        "updated_at": MediaItem.updated_at,
        "rating": MediaItem.rating,
        "title": MediaItem.title,
    }[sort]
    order_fn = asc if order == "asc" else desc
    q = q.order_by(order_fn(sort_col), desc(MediaItem.id))
    return q.all()


@router.post("", response_model=MediaItemResponse, status_code=status.HTTP_201_CREATED)
def create_item(payload: MediaItemCreate, db: Session = Depends(get_db)):
    item = MediaItem(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)

    if item.episodes_watched > 0:
        minutes = 120 if item.media_type == "movie" else item.episodes_watched * 45
        db.add(
            WatchLog(
                media_item_id=item.id,
                episodes_delta=item.episodes_watched,
                minutes_watched=minutes,
            )
        )
        db.commit()

    return item


@router.get("/{item_id}", response_model=MediaItemResponse)
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(MediaItem).filter(MediaItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Media item not found")
    return item


@router.patch("/{item_id}", response_model=MediaItemResponse)
def update_item(item_id: int, payload: MediaItemUpdate, db: Session = Depends(get_db)):
    item = db.query(MediaItem).filter(MediaItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Media item not found")

    prev_eps = item.episodes_watched
    prev_status = item.status
    data = payload.model_dump(exclude_unset=True)

    for key, val in data.items():
        setattr(item, key, val)

    if item.media_type == "movie":
        item.total_episodes = 1
        if item.status == "completed":
            item.episodes_watched = 1

    if item.episodes_watched > item.total_episodes:
        raise HTTPException(status_code=422, detail="episodes_watched cannot exceed total_episodes")

    db.add(item)
    db.commit()
    db.refresh(item)

    ep_delta = item.episodes_watched - prev_eps
    if ep_delta > 0:
        minutes = 120 if item.media_type == "movie" else ep_delta * 45
        db.add(WatchLog(media_item_id=item.id, episodes_delta=ep_delta, minutes_watched=minutes))
        db.commit()
    elif item.media_type == "movie" and prev_status != "completed" and item.status == "completed":
        db.add(WatchLog(media_item_id=item.id, episodes_delta=1, minutes_watched=120))
        db.commit()

    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(MediaItem).filter(MediaItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Media item not found")
    db.delete(item)
    db.commit()
    return None
