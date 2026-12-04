import math
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import MediaItem, WatchLog

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("")
def get_analytics(db: Session = Depends(get_db)):
    items = db.query(MediaItem).all()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    cutoff_30d = now - timedelta(days=30)

    logs = db.query(WatchLog).filter(WatchLog.logged_at >= now - timedelta(days=42)).all()
    minutes_30d = sum(log.minutes_watched for log in logs if log.logged_at >= cutoff_30d)

    totals = {
        "total_items": len(items),
        "watching": sum(1 for i in items if i.status == "watching"),
        "completed": sum(1 for i in items if i.status == "completed"),
        "wishlist": sum(1 for i in items if i.status == "wishlist"),
        "minutes_30d": minutes_30d,
    }

    current_monday = (now - timedelta(days=now.weekday())).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    weekly_buckets = []
    for w in range(5, -1, -1):
        start = current_monday - timedelta(weeks=w)
        end = start + timedelta(weeks=1)
        w_logs = [l for l in logs if start <= l.logged_at < end]
        weekly_buckets.append(
            {
                "week": start.strftime("%b %d"),
                "minutes": sum(l.minutes_watched for l in w_logs),
                "episodes": sum(l.episodes_delta for l in w_logs),
            }
        )

    platform_counts: dict[str, int] = {}
    for item in items:
        platform_counts[item.platform] = platform_counts.get(item.platform, 0) + 1
    by_platform = [
        {"platform": p, "count": c}
        for p, c in sorted(platform_counts.items(), key=lambda x: x[1], reverse=True)
    ]

    cutoff_28d = now - timedelta(days=28)
    recent_eps = sum(l.episodes_delta for l in logs if l.logged_at >= cutoff_28d)
    pace_eps_per_week = max(2.0, round(recent_eps / 4.0, 1))

    completion_estimates = []
    for item in items:
        if item.media_type == "tv_show" and item.status == "watching":
            eps_left = max(0, item.total_episodes - item.episodes_watched)
            est_days = math.ceil((eps_left / pace_eps_per_week) * 7) if eps_left > 0 else 0
            completion_estimates.append(
                {
                    "id": item.id,
                    "title": item.title,
                    "episodes_left": eps_left,
                    "pace_eps_per_week": pace_eps_per_week,
                    "estimated_days": est_days,
                }
            )

    return {
        "totals": totals,
        "weekly_watch_time": weekly_buckets,
        "by_platform": by_platform,
        "completion_estimates": completion_estimates,
    }
