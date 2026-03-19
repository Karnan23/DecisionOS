from fastapi import APIRouter, HTTPException
from app.core.database import Base, engine
from app.core.config import settings

router = APIRouter()

@router.delete("/reset")
def reset_database():

    if settings.APP_ENV != "development":
        raise HTTPException(status_code=403, detail="Not allowed")

    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    return {"status": "Database fully reset successful"}