from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1 import api_router
from app.api.v1.endpoints import dev
import app.models  # noqa: F401 — ensures models are registered

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="DecisionOS API",
    description="AI-powered Decision Intelligence System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
if settings.APP_ENV == "development":
    app.include_router(dev.router, prefix="/dev", tags=["dev"])


@app.get("/health")
def health():
    return {"status": "ok", "app": "DecisionOS", "version": "1.0.0"}
