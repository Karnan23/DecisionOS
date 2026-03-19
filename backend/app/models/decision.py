from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, Float, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class DecisionStatus(str, enum.Enum):
    DRAFT = "draft"
    ANALYZING = "analyzing"
    ANALYZED = "analyzed"
    DECIDED = "decided"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class DecisionCategory(str, enum.Enum):
    CAREER = "career"
    FINANCIAL = "financial"
    PRODUCT = "product"
    HIRING = "hiring"
    MARKETING = "marketing"
    STRATEGY = "strategy"
    PERSONAL = "personal"
    OTHER = "other"


class Decision(Base):
    __tablename__ = "decisions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Input
    title = Column(String, nullable=False)
    description = Column(Text)
    category = Column(String, default=DecisionCategory.OTHER)
    options = Column(JSON, nullable=False)
    constraints = Column(JSON, default=list)
    goals = Column(JSON, default=list)
    deadline = Column(DateTime(timezone=True), nullable=True)
    context = Column(Text)

    # AI analysis
    status = Column(Enum(DecisionStatus), default=DecisionStatus.DRAFT)
    analysis = Column(JSON, nullable=True)
    framework_used = Column(String, nullable=True)
    recommendation = Column(String, nullable=True)
    confidence_score = Column(Float, nullable=True)
    reasoning = Column(Text, nullable=True)

    # AI metadata
    ai_provider = Column(String, nullable=True)
    ai_model = Column(String, nullable=True)

    # Decision
    chosen_option = Column(String)
    chosen_at = Column(DateTime(timezone=True))

    # Action plan
    action_plan = Column(JSON, default=list)

    # Outcome tracking
    predicted_outcome = Column(Text, nullable=True)
    actual_outcome = Column(Text, nullable=True)
    outcome_rating = Column(Integer, nullable=True)
    outcome_notes = Column(Text, nullable=True)
    outcome_recorded_at = Column(DateTime(timezone=True), nullable=True)
    prediction_accuracy = Column(Float, nullable=True)
    learning_feedback = Column(JSON, nullable=True)

    # Meta
    tags = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    owner = relationship("User", back_populates="decisions")