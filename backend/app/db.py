"""Database connection. SQLAlchemy lets the same code work on MySQL and SQLite."""

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from .config import DATABASE_URL

is_sqlite = DATABASE_URL.startswith("sqlite")
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # quietly reconnect if MySQL closed an idle connection
    **({"connect_args": {"check_same_thread": False}} if is_sqlite else {"pool_recycle": 3600}),
)
if is_sqlite:
    # SQLite only enforces links between tables (e.g. delete a user ->
    # delete their backup) when asked to, once per connection.
    @event.listens_for(engine, "connect")
    def _sqlite_foreign_keys(conn, _):
        conn.execute("PRAGMA foreign_keys=ON")

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    """Give each request its own database session and always close it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
