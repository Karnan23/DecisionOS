from pydantic import BaseModel,Field
from typing import Optional, List, Any, Dict
from datetime import datetime
from app.models.decision import DecisionStatus, DecisionCategory


class OptionInput(BaseModel):
    id: str
    title: str
    description: Optional[str] = ""


class DecisionCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    category: Optional[str] = DecisionCategory.OTHER
    options: List[OptionInput]
    constraints: List[str] = Field(default_factory=list)
    goals: List[str] = Field(default_factory=list)
    deadline: Optional[datetime] = None
    context: Optional[str] = ""
    tags: List[str] = Field(default_factory=list)


class DecisionUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    options: Optional[List[OptionInput]] = None
    constraints: Optional[List[str]] = None
    goals: Optional[List[str]] = None
    deadline: Optional[datetime] = None
    context: Optional[str] = None
    tags: Optional[List[str]] = None


class AnalyzeRequest(BaseModel):
    framework: Optional[str] = "auto"   # auto | swot | cost_benefit | risk_matrix | weighted_scoring
    provider: Optional[str] = None      # override default provider
    model: Optional[str] = None         # override default model


class ChooseOptionRequest(BaseModel):
    chosen_option: str


class ActionPlanRequest(BaseModel):
    chosen_option: str


class OutcomeUpdate(BaseModel):
    actual_outcome: str
    outcome_rating: int = Field(ge=1, le=5)   # 1-5
    outcome_notes: Optional[str] = ""


class DecisionOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    category: Optional[DecisionCategory]
    options: List[Dict[str, Any]]
    constraints: List[str]
    goals: List[str]
    deadline: Optional[datetime]
    context: Optional[str]
    status: DecisionStatus
    framework_used: Optional[str]
    ai_provider: Optional[str]
    ai_model: Optional[str]
    analysis: Optional[Dict[str, Any]]
    recommendation: Optional[str]
    confidence_score: Optional[float]
    reasoning: Optional[str]
    chosen_option: Optional[str]
    chosen_at: Optional[datetime]
    action_plan: Optional[List[Any]]
    predicted_outcome: Optional[str]
    actual_outcome: Optional[str]
    outcome_rating: Optional[int]
    outcome_notes: Optional[str]
    outcome_recorded_at: Optional[datetime]
    tags: List[str]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class DecisionListOut(BaseModel):
    id: int
    title: str
    category: Optional[DecisionCategory]
    status: DecisionStatus
    recommendation: Optional[str]
    confidence_score: Optional[float]
    chosen_option: Optional[str]
    outcome_rating: Optional[int]
    tags: List[str]
    created_at: datetime

    class Config:
        from_attributes = True
