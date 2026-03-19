export type DecisionStatus =
  | "draft"
  | "analyzing"
  | "analyzed"
  | "decided"
  | "in_progress"
  | "completed";

export type DecisionCategory =
  | "career"
  | "financial"
  | "product"
  | "hiring"
  | "marketing"
  | "strategy"
  | "personal"
  | "other";

export interface OptionInput {
  id: string;
  title: string;
  description?: string;
}

export interface OptionAnalysis {
  option_id: string;
  option_title: string;
  score: number;
  pros: string[];
  cons: string[];
  risks: string[];
  opportunities: string[];
  fit_score: number;
  risk_score: number;
  notes: string;
}

export interface ComparisonMatrix {
  criteria: string[];
  scores: Record<string, number[]>;
}

export interface AIAnalysis {
  framework: string;
  options_analysis: OptionAnalysis[];
  comparison_matrix: ComparisonMatrix;
  recommendation: string;
  confidence_score: number;
  reasoning: string;
  predicted_outcome: string;
  key_risks: string[];
  success_factors: string[];
  review_date_suggestion: string;
  _meta: { provider: string; model: string; framework: string };
}

export interface ActionStep {
  week: number;
  phase: string;
  task: string;
  owner: string;
  priority: "high" | "medium" | "low";
  notes?: string;
}

export interface Decision {
  id: number;
  title: string;
  description?: string;
  category: DecisionCategory;
  options: OptionInput[];
  constraints: string[];
  goals: string[];
  deadline?: string;
  context?: string;
  status: DecisionStatus;
  framework_used?: string;
  ai_provider?: string;
  ai_model?: string;
  analysis?: AIAnalysis;
  recommendation?: string;
  confidence_score?: number;
  reasoning?: string;
  chosen_option?: string;
  chosen_at?: string;
  action_plan?: ActionStep[];
  predicted_outcome?: string;
  actual_outcome?: string;
  outcome_rating?: number;
  outcome_notes?: string;
  outcome_recorded_at?: string;
  tags: string[];
  created_at: string;
  updated_at?: string;
}

export interface DecisionListItem {
  id: number;
  title: string;
  category: DecisionCategory;
  status: DecisionStatus;
  recommendation?: string;
  confidence_score?: number;
  chosen_option?: string;
  outcome_rating?: number;
  tags: string[];
  created_at: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  ai_provider: string;
  ai_model: string;
  created_at: string;
}

export interface Stats {
  total: number;
  analyzed: number;
  decided: number;
  with_outcomes: number;
  avg_confidence: number;
  avg_outcome_rating: number;
  by_category: Record<string, number>;
}
