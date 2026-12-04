from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class MediaItem(Base):
    __tablename__ = "media_items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False, index=True)
    director = Column(String(150), nullable=False)
    media_type = Column(String(20), nullable=False, default="movie")
    genre = Column(String(100), nullable=False)
    platform = Column(String(80), nullable=False)
    status = Column(String(20), nullable=False, default="wishlist")
    episodes_watched = Column(Integer, nullable=False, default=0)
    total_episodes = Column(Integer, nullable=False, default=1)
    rating = Column(Integer, nullable=True)
    notes = Column(Text, nullable=True)
    review = Column(Text, nullable=True)
    poster_url = Column(String(500), nullable=True)
    tmdb_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)

    watch_logs = relationship(
        "WatchLog", back_populates="media_item", cascade="all, delete-orphan"
    )


class WatchLog(Base):
    __tablename__ = "watch_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    media_item_id = Column(
        Integer, ForeignKey("media_items.id", ondelete="CASCADE"), nullable=False
    )
    episodes_delta = Column(Integer, nullable=False, default=1)
    minutes_watched = Column(Integer, nullable=False, default=45)
    logged_at = Column(DateTime, default=utcnow, nullable=False, index=True)

    media_item = relationship("MediaItem", back_populates="watch_logs")
