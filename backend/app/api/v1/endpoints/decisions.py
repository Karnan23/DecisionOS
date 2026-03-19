from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.decision import Decision, DecisionStatus
from app.schemas.decision import (
    DecisionCreate, DecisionUpdate, DecisionOut, DecisionListOut,
    AnalyzeRequest, ChooseOptionRequest, OutcomeUpdate, ActionPlanRequest
)
from app.services.ai_service import run_ai_analysis, generate_action_plan
from app.services.decision_engine import calculate_weighted_scores
from app.services.learning_engine import evaluate_decision_learning


router = APIRouter(prefix="/decisions", tags=["decisions"])


@router.post("", response_model=DecisionOut, status_code=status.HTTP_201_CREATED)
def create_decision(
    payload: DecisionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    decision = Decision(
        user_id=current_user.id,
        title=payload.title,
        description=payload.description,
        category=payload.category,
        options=[o.model_dump() for o in payload.options],
        constraints=payload.constraints,
        goals=payload.goals,
        deadline=payload.deadline,
        context=payload.context,
        tags=payload.tags,
        status=DecisionStatus.DRAFT,
    )
    db.add(decision)
    db.commit()
    db.refresh(decision)
    return decision


@router.get("", response_model=List[DecisionListOut])
def list_decisions(
    category: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Decision).filter(Decision.user_id == current_user.id)
    if category:
        query = query.filter(Decision.category == category)
    if status:
        query = query.filter(Decision.status == status)
    return query.order_by(desc(Decision.created_at)).offset(skip).limit(limit).all()


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    decisions = db.query(Decision).filter(Decision.user_id == current_user.id).all()
    total = len(decisions)
    analyzed = sum(1 for d in decisions if d.status not in [DecisionStatus.DRAFT, DecisionStatus.ANALYZING])
    decided = sum(1 for d in decisions if d.chosen_option is not None)
    with_outcomes = sum(1 for d in decisions if d.actual_outcome is not None)
    avg_confidence = (
        sum(d.confidence_score for d in decisions if d.confidence_score) / max(analyzed, 1)
    )
    avg_outcome_rating = (
        sum(d.outcome_rating for d in decisions if d.outcome_rating) / max(with_outcomes, 1)
    )
    categories = {}
    for d in decisions:
        categories[d.category] = categories.get(d.category, 0) + 1
    return {
        "total": total,
        "analyzed": analyzed,
        "decided": decided,
        "with_outcomes": with_outcomes,
        "avg_confidence": round(avg_confidence, 1),
        "avg_outcome_rating": round(avg_outcome_rating, 1),
        "by_category": categories,
    }


@router.get("/{decision_id}", response_model=DecisionOut)
def get_decision(
    decision_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    decision = db.query(Decision).filter(
        Decision.id == decision_id, Decision.user_id == current_user.id
    ).first()
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    return decision


@router.patch("/{decision_id}", response_model=DecisionOut)
def update_decision(
    decision_id: int,
    payload: DecisionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    decision = db.query(Decision).filter(
        Decision.id == decision_id, Decision.user_id == current_user.id
    ).first()
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    for field, value in payload.model_dump(exclude_none=True).items():
        if field == "options":
            value = [o.model_dump() if hasattr(o, "model_dump") else o for o in value]
        setattr(decision, field, value)
    db.commit()
    db.refresh(decision)
    return decision


@router.delete("/{decision_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_decision(
    decision_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    decision = db.query(Decision).filter(
        Decision.id == decision_id, Decision.user_id == current_user.id
    ).first()
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    db.delete(decision)
    db.commit()


@router.post("/{decision_id}/analyze", response_model=DecisionOut)
async def analyze_decision(
    decision_id: int,
    payload: AnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    decision = db.query(Decision).filter(
        Decision.id == decision_id, Decision.user_id == current_user.id
    ).first()
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")

    decision.status = DecisionStatus.ANALYZING
    db.commit()

    provider = payload.provider or current_user.ai_provider
    model = payload.model or current_user.ai_model

    try:
        decision_data = {
            "title": decision.title,
            "description": decision.description,
            "category": decision.category,
            "context": decision.context,
            "options": decision.options,
            "constraints": decision.constraints,
            "goals": decision.goals,
        }
        result = await run_ai_analysis(
            decision_data=decision_data,
            framework=payload.framework,
            provider=provider,
            model=model,
        )

        if result is None:
            result = {
                "framework": payload.framework,
                "recommendation": None,
                "confidence_score": 0,
                "reasoning": "AI analysis failed",
            }

        weights = {
            "growth": 0.4,
            "risk": 0.3,
            "cost": 0.3
        }

        scores = calculate_weighted_scores(result, weights)
        result["system_scores"] = scores

        decision.analysis = result
        decision.framework_used = result.get("framework", payload.framework)
        decision.recommendation = result.get("recommendation")
        decision.confidence_score = result.get("confidence_score")
        decision.reasoning = result.get("reasoning")
        decision.predicted_outcome = result.get("predicted_outcome")
        decision.ai_provider = provider
        decision.ai_model = model
        decision.status = DecisionStatus.ANALYZED
        db.commit()
        db.refresh(decision)
        return decision
    
    except Exception as e:
        decision.status = DecisionStatus.DRAFT
        db.commit()
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")


@router.post("/{decision_id}/choose", response_model=DecisionOut)
async def choose_option(
    decision_id: int,
    payload: ChooseOptionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    decision = db.query(Decision).filter(
        Decision.id == decision_id, Decision.user_id == current_user.id
    ).first()
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")

    valid_ids = [o["id"] for o in decision.options]
    if payload.chosen_option not in valid_ids:
        raise HTTPException(status_code=400, detail="Invalid option id")

    decision.chosen_option = payload.chosen_option
    decision.chosen_at = datetime.utcnow()
    decision.status = DecisionStatus.DECIDED

    # Generate action plan
    try:
        decision_data = {
            "title": decision.title,
            "category": decision.category,
            "options": decision.options,
            "goals": decision.goals,
        }
        plan = await generate_action_plan(
            decision_data=decision_data,
            chosen_option=payload.chosen_option,
            provider=current_user.ai_provider,
            model=current_user.ai_model,
        )
        decision.action_plan = plan
        decision.status = DecisionStatus.IN_PROGRESS
    except Exception:
        pass  # action plan is optional

    db.commit()
    db.refresh(decision)
    return decision


@router.post("/{decision_id}/outcome", response_model=DecisionOut)
def record_outcome(
    decision_id: int,
    payload: OutcomeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    decision = db.query(Decision).filter(
        Decision.id == decision_id, Decision.user_id == current_user.id
    ).first()
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")

    decision.actual_outcome = payload.actual_outcome
    decision.outcome_rating = payload.outcome_rating
    decision.outcome_notes = payload.outcome_notes
    decision.outcome_recorded_at = datetime.utcnow()
    decision.status = DecisionStatus.COMPLETED
    learning = evaluate_decision_learning(decision)

    if learning:
        accuracy, feedback = learning
        decision.prediction_accuracy = accuracy
        decision.learning_feedback = feedback

    db.commit()
    db.refresh(decision)
    return decision
