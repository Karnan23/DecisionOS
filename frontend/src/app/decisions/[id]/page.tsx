"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Brain, CheckCircle, Loader2, ArrowLeft, Zap, Target, AlertTriangle,
  TrendingUp, Star, BarChart2, Trash2, RefreshCw
} from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import DashboardLayout from "@/app/dashboard/layout";
import { Decision } from "@/types";
import {
  cn, formatDate, STATUS_LABELS, STATUS_COLORS, CATEGORY_ICONS,
  getConfidenceColor, FRAMEWORKS
} from "@/lib/utils";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from "recharts";

export default function DecisionDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [showOutcomeForm, setShowOutcomeForm] = useState(false);
  const [outcomeData, setOutcomeData] = useState({ actual_outcome: "", outcome_rating: 5, outcome_notes: "" });
  const [activeTab, setActiveTab] = useState<"analysis" | "action" | "outcome">("analysis");

  const load = async () => {
    try {
      const { data } = await api.get(`/decisions/${id}`);
      setDecision(data);
    } catch {
      toast.error("Decision not found");
      router.push("/history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const reanalyze = async () => {
    if (!decision) return;
    setAnalyzing(true);
    try {
      const { data } = await api.post(`/decisions/${id}/analyze`, { framework: "auto" });
      setDecision(data);
      toast.success("Re-analysis complete!");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const chooseOption = async (optionId: string) => {
    setChoosing(true);
    try {
      const { data } = await api.post(`/decisions/${id}/choose`, { chosen_option: optionId });
      setDecision(data);
      toast.success("Decision made! Action plan generated.");
      setActiveTab("action");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to record choice");
    } finally {
      setChoosing(false);
    }
  };

  const recordOutcome = async () => {
    try {
      const { data } = await api.post(`/decisions/${id}/outcome`, outcomeData);
      setDecision(data);
      setShowOutcomeForm(false);
      toast.success("Outcome recorded! Your decision intelligence grows.");
    } catch (err: any) {
      toast.error("Failed to record outcome");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this decision?")) return;
    await api.delete(`/decisions/${id}`);
    toast.success("Decision deleted");
    router.push("/history");
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex items-center justify-center h-full min-h-screen">
        <Loader2 size={24} className="animate-spin text-os-accent" />
      </div>
    </DashboardLayout>
  );

  if (!decision) return null;

  const analysis = decision.analysis;
  const chosenOpt = decision.chosen_option
    ? decision.options.find(o => o.id === decision.chosen_option)
    : null;
  const recommendedOpt = decision.recommendation
    ? decision.options.find(o => o.id === decision.recommendation)
    : null;

  // Radar chart data
  const radarData = analysis?.options_analysis?.map(oa => ({
    name: oa.option_id,
    "Fit": oa.fit_score,
    "Score": oa.score,
    "Safety": 100 - oa.risk_score,
  })) ?? [];

  // Bar chart data
  const barData = analysis?.options_analysis?.map(oa => ({
    name: `Option ${oa.option_id}`,
    score: oa.score,
  })) ?? [];

  const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <DashboardLayout>
      <div className="p-8 max-w-4xl">
        {/* Back */}
        <Link href="/history" className="flex items-center gap-2 text-os-muted hover:text-os-text text-sm mb-6 transition-colors w-fit">
          <ArrowLeft size={14} /> Back to History
        </Link>

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start gap-4">
            <div className="text-3xl mt-1">{CATEGORY_ICONS[decision.category] || "⚡"}</div>
            <div>
              <h1 className="font-display text-2xl font-700 mb-1">{decision.title}</h1>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn("px-2.5 py-1 rounded-lg border text-xs font-medium", STATUS_COLORS[decision.status])}>
                  {STATUS_LABELS[decision.status]}
                </span>
                {decision.framework_used && (
                  <span className="text-xs text-os-muted bg-os-border/50 px-2 py-1 rounded-lg">
                    {FRAMEWORKS.find(f => f.value === decision.framework_used)?.label || decision.framework_used}
                  </span>
                )}
                <span className="text-xs text-os-muted">{formatDate(decision.created_at)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {analysis && (
              <button onClick={reanalyze} disabled={analyzing}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-os-muted hover:text-os-text border border-os-border hover:border-os-accent/30 text-xs transition-all">
                {analyzing ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />} Re-analyze
              </button>
            )}
            <button onClick={handleDelete} className="p-2 rounded-lg text-os-muted hover:text-os-danger hover:bg-os-danger/5 border border-os-border transition-all">
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* AI Recommendation banner */}
        {decision.recommendation && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl mb-6 border border-os-accent/30 bg-os-accent/5">
            <div className="flex items-center gap-3 mb-2">
              <Brain size={18} className="text-os-glow" />
              <span className="font-display font-600 text-os-glow">AI Recommendation</span>
              {decision.confidence_score && (
                <span className={cn("ml-auto font-mono font-700 text-lg", getConfidenceColor(decision.confidence_score))}>
                  {Math.round(decision.confidence_score)}% confidence
                </span>
              )}
            </div>
            <div className="font-medium mb-2">
              Go with <span className="text-os-glow">Option {decision.recommendation}</span>
              {recommendedOpt && <span className="text-os-muted"> — {recommendedOpt.title}</span>}
            </div>
            {decision.reasoning && <p className="text-os-muted text-sm leading-relaxed">{decision.reasoning}</p>}
          </motion.div>
        )}

        {/* No analysis yet */}
        {!analysis && decision.status === "draft" && (
          <div className="text-center py-12 rounded-2xl border border-dashed border-os-border mb-6">
            <Brain size={32} className="text-os-muted mx-auto mb-3" />
            <p className="text-os-muted mb-4">No AI analysis yet</p>
            <button onClick={reanalyze} disabled={analyzing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent text-white text-sm font-medium shadow-glow">
              {analyzing ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />} Run AI Analysis
            </button>
          </div>
        )}

        {/* Tabs */}
        {analysis && (
          <div className="flex gap-1 mb-6 p-1 bg-os-card rounded-xl border border-os-border w-fit">
            {[
              { key: "analysis", label: "Analysis", icon: BarChart2 },
              { key: "action", label: "Action Plan", icon: Target },
              { key: "outcome", label: "Outcome", icon: TrendingUp },
            ].map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  activeTab === tab.key ? "bg-os-accent text-white shadow-glow" : "text-os-muted hover:text-os-text"
                )}>
                <tab.icon size={13} /> {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* ANALYSIS TAB */}
        {activeTab === "analysis" && analysis && (
          <div className="space-y-6">
            {/* Score chart */}
            {barData.length > 0 && (
              <div className="p-6 rounded-2xl bg-os-card border border-os-border">
                <h3 className="font-display font-600 mb-4">Option Scores</h3>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={barData} barSize={40}>
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "#13131f",
                        border: "1px solid #1e293b",
                        color: "#ffffff"
                      }}
                      labelStyle={{ color: "#ffffff" }}
                      itemStyle={{ color: "#ffffff" }}
                    />
                    <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                      {barData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Option cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.options_analysis?.map((oa, i) => {
                const opt = decision.options.find(o => o.id === oa.option_id);
                const isRecommended = oa.option_id === decision.recommendation;
                const isChosen = oa.option_id === decision.chosen_option;
                return (
                  <div key={i} className={cn(
                    "p-5 rounded-2xl border transition-all",
                    isChosen ? "border-os-success/40 bg-os-success/5" :
                    isRecommended ? "border-os-accent/40 bg-os-accent/5" :
                    "border-os-border bg-os-card"
                  )}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-os-accent/20 text-os-glow text-xs font-700 flex items-center justify-center">{oa.option_id}</div>
                        <span className="font-medium text-sm">{opt?.title || oa.option_title}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {isChosen && <span className="text-xs text-os-success bg-os-success/10 px-2 py-0.5 rounded-full">Chosen</span>}
                        {isRecommended && !isChosen && <span className="text-xs text-os-glow bg-os-accent/10 px-2 py-0.5 rounded-full">AI Pick</span>}
                        <span className={cn("font-mono font-700 text-sm", getConfidenceColor(oa.score))}>{oa.score}</span>
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      {oa.pros?.length > 0 && (
                        <div>
                          <div className="text-os-success font-medium mb-1">Pros</div>
                          {oa.pros.map((p, j) => <div key={j} className="text-os-muted flex items-start gap-1"><span className="text-os-success mt-0.5">+</span>{p}</div>)}
                        </div>
                      )}
                      {oa.cons?.length > 0 && (
                        <div>
                          <div className="text-os-danger font-medium mb-1">Cons</div>
                          {oa.cons.map((c, j) => <div key={j} className="text-os-muted flex items-start gap-1"><span className="text-os-danger mt-0.5">−</span>{c}</div>)}
                        </div>
                      )}
                      {oa.risks?.length > 0 && (
                        <div>
                          <div className="text-os-warning font-medium mb-1">Risks</div>
                          {oa.risks.map((r, j) => <div key={j} className="text-os-muted flex items-start gap-1"><AlertTriangle size={10} className="text-os-warning mt-0.5 shrink-0" />{r}</div>)}
                        </div>
                      )}
                    </div>

                    {/* Choose button */}
                    {!decision.chosen_option && (
                      <button onClick={() => chooseOption(oa.option_id)} disabled={choosing}
                        className={cn(
                          "w-full mt-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2",
                          isRecommended
                            ? "bg-os-accent hover:bg-os-accent-dim text-white shadow-glow"
                            : "border border-os-border text-os-muted hover:text-os-text hover:border-os-accent/30"
                        )}>
                        {choosing ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                        Choose this option
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Key insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.key_risks?.length > 0 && (
                <div className="p-5 rounded-2xl bg-os-card border border-os-border">
                  <h4 className="font-display font-600 text-sm mb-3 flex items-center gap-2"><AlertTriangle size={14} className="text-os-warning" /> Key Risks</h4>
                  <ul className="space-y-2">
                    {analysis.key_risks.map((r, i) => <li key={i} className="text-os-muted text-xs flex items-start gap-2"><span className="text-os-warning mt-0.5">•</span>{r}</li>)}
                  </ul>
                </div>
              )}
              {analysis.success_factors?.length > 0 && (
                <div className="p-5 rounded-2xl bg-os-card border border-os-border">
                  <h4 className="font-display font-600 text-sm mb-3 flex items-center gap-2"><CheckCircle size={14} className="text-os-success" /> Success Factors</h4>
                  <ul className="space-y-2">
                    {analysis.success_factors.map((s, i) => <li key={i} className="text-os-muted text-xs flex items-start gap-2"><span className="text-os-success mt-0.5">•</span>{s}</li>)}
                  </ul>
                </div>
              )}
            </div>

            {analysis.predicted_outcome && (
              <div className="p-5 rounded-2xl bg-os-card border border-os-border">
                <h4 className="font-display font-600 text-sm mb-2 flex items-center gap-2"><TrendingUp size={14} className="text-os-glow" /> Predicted Outcome</h4>
                <p className="text-os-muted text-sm leading-relaxed">{analysis.predicted_outcome}</p>
              </div>
            )}
          </div>
        )}

        {/* ACTION PLAN TAB */}
        {activeTab === "action" && (
          <div>
            {decision.chosen_option ? (
              <div>
                <div className="p-4 rounded-xl border border-os-success/30 bg-os-success/5 mb-6 flex items-center gap-3">
                  <CheckCircle size={16} className="text-os-success" />
                  <div>
                    <div className="text-sm font-medium">Decision made on {decision.chosen_at ? formatDate(decision.chosen_at) : "—"}</div>
                    <div className="text-os-muted text-xs">
                      Chose: <strong className="text-os-text">Option {decision.chosen_option}</strong> — {chosenOpt?.title}
                    </div>
                  </div>
                </div>

                {decision.action_plan && decision.action_plan.length > 0 ? (
                  <div className="space-y-3">
                    {decision.action_plan.map((step, i) => (
                      <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-os-card border border-os-border">
                        <div className="w-8 h-8 rounded-full bg-os-accent/10 text-os-glow text-xs font-700 flex items-center justify-center shrink-0">
                          W{step.week}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium">{step.task}</div>
                          <div className="text-os-muted text-xs mt-1">{step.phase} · {step.owner}</div>
                          {step.notes && <div className="text-os-muted text-xs mt-1 italic">{step.notes}</div>}
                        </div>
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium",
                          step.priority === "high" ? "text-os-danger bg-os-danger/10" :
                          step.priority === "medium" ? "text-os-warning bg-os-warning/10" :
                          "text-os-muted bg-os-muted/10"
                        )}>{step.priority}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-os-muted text-sm text-center py-8">No action plan generated.</p>
                )}
              </div>
            ) : (
              <div className="text-center py-12 rounded-2xl border border-dashed border-os-border">
                <Target size={32} className="text-os-muted mx-auto mb-3" />
                <p className="text-os-muted">Choose an option first to generate your action plan</p>
              </div>
            )}
          </div>
        )}

        {/* OUTCOME TAB */}
        {activeTab === "outcome" && (
          <div>
            {decision.actual_outcome ? (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-os-card border border-os-success/30">
                  <h3 className="font-display font-600 mb-3 flex items-center gap-2">
                    <Star size={16} className="text-os-warning" /> Actual Outcome
                  </h3>
                  <p className="text-sm leading-relaxed mb-4">{decision.actual_outcome}</p>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-os-muted text-xs">Rating:</span>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(n => (
                        <Star key={n} size={14} className={n <= (decision.outcome_rating || 0) ? "text-os-warning fill-os-warning" : "text-os-border"} />
                      ))}
                    </div>
                  </div>
                  {decision.outcome_notes && <p className="text-os-muted text-xs italic">{decision.outcome_notes}</p>}
                </div>

                {decision.predicted_outcome && (
                  <div className="p-5 rounded-2xl bg-os-card border border-os-border">
                    <h4 className="font-display font-600 text-sm mb-2 flex items-center gap-2">
                      <Brain size={14} className="text-os-glow" /> What AI Predicted
                    </h4>
                    <p className="text-os-muted text-sm leading-relaxed">{decision.predicted_outcome}</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {!showOutcomeForm ? (
                  <div className="text-center py-12 rounded-2xl border border-dashed border-os-border">
                    <TrendingUp size={32} className="text-os-muted mx-auto mb-3" />
                    <p className="text-os-muted mb-2">No outcome recorded yet</p>
                    <p className="text-os-muted text-xs mb-6">Track what actually happened to improve future decisions</p>
                    {decision.chosen_option && (
                      <button onClick={() => setShowOutcomeForm(true)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent text-white text-sm font-medium shadow-glow">
                        <Star size={14} /> Record Outcome
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-os-card border border-os-border space-y-4">
                    <h3 className="font-display font-600">Record Actual Outcome</h3>
                    <div>
                      <label className="block text-sm font-medium mb-2">What actually happened?</label>
                      <textarea value={outcomeData.actual_outcome} onChange={e => setOutcomeData(d => ({ ...d, actual_outcome: e.target.value }))}
                        rows={4} placeholder="Describe the real outcome..."
                        className="w-full px-4 py-3 rounded-xl bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Outcome Rating</label>
                      <div className="flex gap-2">
                        {[1,2,3,4,5].map(n => (
                          <button key={n} onClick={() => setOutcomeData(d => ({ ...d, outcome_rating: n }))}
                            className={cn("w-10 h-10 rounded-xl border text-sm font-700 transition-all",
                              outcomeData.outcome_rating >= n ? "border-os-warning bg-os-warning/20 text-os-warning" : "border-os-border text-os-muted"
                            )}>
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Notes</label>
                      <textarea value={outcomeData.outcome_notes} onChange={e => setOutcomeData(d => ({ ...d, outcome_notes: e.target.value }))}
                        rows={2} placeholder="Lessons learned..."
                        className="w-full px-4 py-3 rounded-xl bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm resize-none"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={recordOutcome}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent text-white text-sm font-medium shadow-glow">
                        <CheckCircle size={14} /> Save Outcome
                      </button>
                      <button onClick={() => setShowOutcomeForm(false)} className="px-4 py-2.5 rounded-xl border border-os-border text-os-muted text-sm">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
