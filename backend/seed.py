from datetime import datetime, timedelta, timezone
from app.database import Base, SessionLocal, engine
from app.models import MediaItem, WatchLog

Base.metadata.create_all(bind=engine)


def seed():
    db = SessionLocal()
    try:
        if db.query(MediaItem).count() > 0:
            print("Database already seeded.")
            return

        samples = [
            MediaItem(title="Severance", director="Dan Erickson", media_type="tv_show", genre="Sci-Fi", platform="Apple TV+", status="watching", episodes_watched=7, total_episodes=19, rating=5, notes="Sharp corporate satire and tense cliffhangers", review="A razor-sharp thriller with unforgettable production design."),
            MediaItem(title="Dune: Part Two", director="Denis Villeneuve", media_type="movie", genre="Sci-Fi", platform="Prime Video", status="completed", episodes_watched=1, total_episodes=1, rating=5, notes="Massive sound design and sandworm sequence", review="Monumental sci-fi filmmaking that earns every minute on screen."),
            MediaItem(title="Slow Horses", director="Will Smith", media_type="tv_show", genre="Thriller", platform="Apple TV+", status="watching", episodes_watched=12, total_episodes=24, rating=4, notes="Gary Oldman steals every scene", review="Witty, fast-paced British espionage with zero filler."),
            MediaItem(title="Fallout", director="Geneva Robertson-Dworet", media_type="tv_show", genre="Sci-Fi", platform="Prime Video", status="completed", episodes_watched=8, total_episodes=8, rating=4, notes="Great retro-futuristic tone", review="Faithful, darkly funny adaptation that works even for newcomers."),
            MediaItem(title="Past Lives", director="Celine Song", media_type="movie", genre="Drama", platform="Netflix", status="completed", episodes_watched=1, total_episodes=1, rating=5, notes="Quietly devastating final scene", review="Delicate, deeply human storytelling anchored by restrained performances."),
            MediaItem(title="3 Body Problem", director="David Benioff", media_type="tv_show", genre="Sci-Fi", platform="Netflix", status="wishlist", episodes_watched=0, total_episodes=8),
            MediaItem(title="The Holdovers", director="Alexander Payne", media_type="movie", genre="Comedy", platform="JioHotstar", status="completed", episodes_watched=1, total_episodes=1, rating=4, notes="Warm winter atmosphere", review="Bittersweet character comedy with genuine heart."),
            MediaItem(title="Panchayat", director="Deepak Kumar Mishra", media_type="tv_show", genre="Comedy", platform="Prime Video", status="watching", episodes_watched=18, total_episodes=24, rating=5, notes="Grounded small-town humor", review="Warm, effortless ensemble comedy that never feels forced."),
        ]
        db.add_all(samples)
        db.commit()

        now = datetime.now(timezone.utc).replace(tzinfo=None)
        log_entries = [
            WatchLog(media_item_id=samples[0].id, episodes_delta=3, minutes_watched=150, logged_at=now - timedelta(days=2)),
            WatchLog(media_item_id=samples[1].id, episodes_delta=1, minutes_watched=166, logged_at=now - timedelta(days=5)),
            WatchLog(media_item_id=samples[2].id, episodes_delta=4, minutes_watched=190, logged_at=now - timedelta(days=10)),
            WatchLog(media_item_id=samples[3].id, episodes_delta=4, minutes_watched=210, logged_at=now - timedelta(days=17)),
            WatchLog(media_item_id=samples[4].id, episodes_delta=1, minutes_watched=106, logged_at=now - timedelta(days=22)),
            WatchLog(media_item_id=samples[7].id, episodes_delta=5, minutes_watched=175, logged_at=now - timedelta(days=29)),
        ]
        db.add_all(log_entries)
        db.commit()
        print("Seeded 8 media items and 6 watch log entries.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
