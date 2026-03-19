import json
import re
from typing import Optional
from app.core.config import settings


SYSTEM_PROMPT = """You are DecisionOS — an expert Decision Intelligence Engine.
Your job is to analyze decisions with structured frameworks and provide clear, reasoned recommendations.
Always respond in valid JSON only. No markdown, no preamble, no explanation outside the JSON."""


def _build_decision_prompt(decision_data: dict, framework: str) -> str:
    options_text = "\n".join(
        [f"  - Option {o['id']}: {o['title']} — {o.get('description', '')}"
         for o in decision_data["options"]]
    )
    constraints_text = ", ".join(decision_data.get("constraints", [])) or "None specified"
    goals_text = ", ".join(decision_data.get("goals", [])) or "None specified"

    return f"""Analyze this decision using the {framework.upper()} framework.

DECISION: {decision_data["title"]}
DESCRIPTION: {decision_data.get("description", "")}
CATEGORY: {decision_data.get("category", "general")}
CONTEXT: {decision_data.get("context", "")}

OPTIONS:
{options_text}

CONSTRAINTS: {constraints_text}
GOALS: {goals_text}

Return ONLY this JSON structure:
{{
  "framework": "{framework}",
  "options_analysis": [
    {{
      "option_id": "A",
      "option_title": "...",
      "score": 72,
      "pros": ["...", "..."],
      "cons": ["...", "..."],
      "risks": ["...", "..."],
      "opportunities": ["...", "..."],
      "fit_score": 80,
      "risk_score": 40,
      "notes": "..."
    }}
  ],
  "comparison_matrix": {{
    "criteria": ["growth potential", "risk", "cost", "time to value"],
    "scores": {{
      "A": [8, 6, 7, 5],
      "B": [5, 9, 8, 8]
    }}
  }},
  "recommendation": "A",
  "confidence_score": 72,
  "reasoning": "Plain language explanation of why this option is recommended...",
  "predicted_outcome": "What we predict will happen if the recommended option is chosen...",
  "key_risks": ["risk 1", "risk 2"],
  "success_factors": ["factor 1", "factor 2"],
  "review_date_suggestion": "30 days"
}}"""


def _select_framework(decision_data: dict) -> str:
    category = decision_data.get("category", "other").lower()
    mapping = {
        "career": "weighted_scoring",
        "financial": "cost_benefit",
        "product": "risk_matrix",
        "hiring": "weighted_scoring",
        "marketing": "cost_benefit",
        "strategy": "swot",
        "personal": "weighted_scoring",
    }
    return mapping.get(category, "weighted_scoring")


async def analyze_with_openai(decision_data: dict, framework: str, model: str) -> dict:
    from openai import AsyncOpenAI
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    prompt = _build_decision_prompt(decision_data, framework)

    response = await client.chat.completions.create(
        model=model or "gpt-4o",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3,
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content)


async def analyze_with_anthropic(decision_data: dict, framework: str, model: str) -> dict:
    import anthropic
    client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
    prompt = _build_decision_prompt(decision_data, framework)

    message = await client.messages.create(
        model=model or "claude-sonnet-4-20250514",
        max_tokens=2000,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}]
    )
    text = message.content[0].text
    # Strip markdown fences if present
    text = re.sub(r"```json|```", "", text).strip()
    return json.loads(text)


async def analyze_with_groq(decision_data: dict, framework: str, model: str) -> dict:
    from groq import AsyncGroq
    client = AsyncGroq(api_key=settings.GROQ_API_KEY)
    prompt = _build_decision_prompt(decision_data, framework)

    response = await client.chat.completions.create(
        model=model or "llama3-70b-8192",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3,
    )
    text = response.choices[0].message.content
    text = re.sub(r"```json|```", "", text).strip()
    return json.loads(text)


async def run_ai_analysis(
    decision_data: dict,
    framework: str = "auto",
    provider: Optional[str] = None,
    model: Optional[str] = None,
) -> dict:
    if framework == "auto":
        framework = _select_framework(decision_data)

    provider = provider or settings.DEFAULT_AI_PROVIDER
    model = model or settings.DEFAULT_AI_MODEL

    try:
        if provider == "openai":
            result = await analyze_with_openai(decision_data, framework, model)

        elif provider == "anthropic":
            result = await analyze_with_anthropic(decision_data, framework, model)

        elif provider == "groq":
            result = await analyze_with_groq(decision_data, framework, model)

        else:
            raise ValueError(f"Unknown provider: {provider}")

        return result
    
    except Exception as e:
        return {
        "framework": framework,
        "error": str(e),
        "recommendation": None,
        "confidence_score": 0,
        "reasoning": "AI analysis failed"
        }


async def generate_action_plan(decision_data: dict, chosen_option: str, provider: Optional[str] = None, model: Optional[str] = None) -> list:
    provider = provider or settings.DEFAULT_AI_PROVIDER
    model = model or settings.DEFAULT_AI_MODEL

    chosen = next((o for o in decision_data["options"] if o["id"] == chosen_option), None)
    if not chosen:
        return []

    prompt = f"""Create a detailed action plan for this decision.

DECISION: {decision_data["title"]}
CHOSEN OPTION: {chosen['title']} — {chosen.get('description', '')}
CATEGORY: {decision_data.get('category', 'general')}
GOALS: {', '.join(decision_data.get('goals', []))}

Return ONLY a JSON array of action steps:
[
  {{
    "week": 1,
    "phase": "Planning",
    "task": "Define success metrics and KPIs",
    "owner": "You",
    "priority": "high",
    "notes": "..."
  }},
  ...
]
Provide 6-10 concrete, actionable steps spread across realistic timeline."""

    system = "You are an action planning expert. Respond in valid JSON only."

    if provider == "openai":
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        response = await client.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": system}, {"role": "user", "content": prompt}],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        raw = json.loads(response.choices[0].message.content)
        return raw if isinstance(raw, list) else raw.get("steps", raw.get("action_plan", []))

    elif provider == "anthropic":
        import anthropic
        client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        msg = await client.messages.create(
            model=model or "claude-sonnet-4-20250514",
            max_tokens=1500,
            system=system,
            messages=[{"role": "user", "content": prompt}]
        )
        text = re.sub(r"```json|```", "", msg.content[0].text).strip()
        raw = json.loads(text)
        return raw if isinstance(raw, list) else raw.get("steps", raw.get("action_plan", []))

    elif provider == "groq":
        from groq import AsyncGroq
        client = AsyncGroq(api_key=settings.GROQ_API_KEY)
        response = await client.chat.completions.create(
            model=model or "llama-3.3-70b-versatile",
            messages=[{"role": "system", "content": system}, {"role": "user", "content": prompt}],
            temperature=0.3,
        )
        text = re.sub(r"```json|```", "", response.choices[0].message.content).strip()
        raw = json.loads(text)
        return raw if isinstance(raw, list) else raw.get("steps", raw.get("action_plan", []))

    return []
