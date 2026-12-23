"""FitFlow server. Start it with:  .venv\\Scripts\\fastapi dev app/main.py"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import CORS_ORIGINS
from .db import Base, engine
from .routers import auth, data


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Create any missing tables. (Later, Alembic will handle changes to tables.)
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="FitFlow API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router)
app.include_router(data.router)


@app.get("/api/health", tags=["status"])
def health():
    return {"ok": True}
