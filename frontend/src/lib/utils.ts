import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DecisionStatus, DecisionCategory } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STATUS_LABELS: Record<DecisionStatus, string> = {
  draft: "Draft",
  analyzing: "Analyzing...",
  analyzed: "Analyzed",
  decided: "Decided",
  in_progress: "In Progress",
  completed: "Completed",
};

export const STATUS_COLORS: Record<DecisionStatus, string> = {
  draft: "text-os-muted bg-os-muted/10 border-os-muted/20",
  analyzing: "text-os-warning bg-os-warning/10 border-os-warning/20 animate-pulse",
  analyzed: "text-os-glow bg-os-accent/10 border-os-accent/20",
  decided: "text-os-success bg-os-success/10 border-os-success/20",
  in_progress: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  completed: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
};

export const CATEGORY_LABELS: Record<DecisionCategory, string> = {
  career: "Career",
  financial: "Financial",
  product: "Product",
  hiring: "Hiring",
  marketing: "Marketing",
  strategy: "Strategy",
  personal: "Personal",
  other: "Other",
};

export const CATEGORY_ICONS: Record<DecisionCategory, string> = {
  career: "💼",
  financial: "💰",
  product: "🚀",
  hiring: "👥",
  marketing: "📣",
  strategy: "🎯",
  personal: "🧠",
  other: "⚡",
};

export const AI_PROVIDERS = [
  { value: "openai", label: "OpenAI", models: ["gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo"] },
  { value: "anthropic", label: "Anthropic Claude", models: ["claude-sonnet-4-20250514", "claude-haiku-4-5-20251001"] },
  { value: "groq", label: "Groq", models: ["llama3-70b-8192", "mixtral-8x7b-32768", "llama3-8b-8192"] },
];

export const FRAMEWORKS = [
  { value: "auto", label: "Auto (AI selects best)", description: "AI picks the best framework for your decision type" },
  { value: "weighted_scoring", label: "Weighted Scoring", description: "Score options against weighted criteria" },
  { value: "swot", label: "SWOT Analysis", description: "Strengths, Weaknesses, Opportunities, Threats" },
  { value: "cost_benefit", label: "Cost–Benefit", description: "Financial & resource cost vs. expected benefit" },
  { value: "risk_matrix", label: "Risk Matrix", description: "Map likelihood vs. impact of risks" },
];

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric"
  });
}

export function getConfidenceColor(score: number) {
  if (score >= 70) return "text-os-success";
  if (score >= 50) return "text-os-warning";
  return "text-os-danger";
}
