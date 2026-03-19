from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    ai_provider = Column(String, nullable=True)
    ai_model = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    decisions = relationship("Decision", back_populates="owner", cascade="all, delete-orphan")
