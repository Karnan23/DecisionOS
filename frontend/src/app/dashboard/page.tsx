"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, TrendingUp, CheckCircle, Brain, Target, ArrowRight, Zap } from "lucide-react";
import { formatDate, STATUS_LABELS, STATUS_COLORS, CATEGORY_ICONS, getConfidenceColor, cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import { Stats, DecisionListItem } from "@/types";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<DecisionListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/decisions/stats"),
      api.get("/decisions?limit=5"),
    ]).then(([statsRes, decisionsRes]) => {
      setStats(statsRes.data);
      setRecent(decisionsRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Total Decisions", value: stats?.total ?? 0, icon: Brain, color: "text-os-glow" },
    { label: "Analyzed", value: stats?.analyzed ?? 0, icon: Zap, color: "text-os-warning" },
    { label: "Decided", value: stats?.decided ?? 0, icon: CheckCircle, color: "text-os-success" },
    { label: "Avg Confidence", value: stats ? `${stats.avg_confidence}%` : "—", icon: Target, color: "text-os-accent" },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-700 mb-1">
            Good {new Date().getHours() < 12 ? "morning" : "afternoon"}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-os-muted">Your decision intelligence overview</p>
        </div>
        <Link href="/decisions/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent hover:bg-os-accent-dim text-white font-medium transition-all shadow-glow text-sm">
          <Plus size={16} /> New Decision
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="p-5 rounded-2xl bg-os-card border border-os-border">
            <div className="flex items-center justify-between mb-3">
              <span className="text-os-muted text-xs font-medium uppercase tracking-wide">{s.label}</span>
              <s.icon size={14} className={s.color} />
            </div>
            <div className={cn("font-display text-3xl font-700", s.color)}>{s.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Avg outcome rating */}
      {stats && stats.with_outcomes > 0 && (
        <div className="mb-8 p-5 rounded-2xl bg-os-card border border-os-border flex items-center gap-4">
          <TrendingUp size={20} className="text-os-success" />
          <div>
            <div className="text-sm font-medium">Outcome Accuracy</div>
            <div className="text-os-muted text-xs">Average outcome rating: {stats.avg_outcome_rating}/5 across {stats.with_outcomes} tracked decisions</div>
          </div>
          <div className="ml-auto">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(n => (
                <div key={n} className={cn("w-6 h-2 rounded-full", n <= Math.round(stats.avg_outcome_rating) ? "bg-os-success" : "bg-os-border")} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Decisions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-600">Recent Decisions</h2>
          <Link href="/history" className="text-os-muted hover:text-os-glow text-sm transition-colors flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="h-16 rounded-xl bg-os-card border border-os-border animate-pulse" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border border-dashed border-os-border">
            <Brain size={32} className="text-os-muted mx-auto mb-3" />
            <p className="text-os-muted mb-4">No decisions yet. Start making smarter choices.</p>
            <Link href="/decisions/new" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent text-white text-sm font-medium shadow-glow">
              <Plus size={14} /> Create your first decision
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recent.map((d) => (
              <Link key={d.id} href={`/decisions/${d.id}`}
                className="flex items-center gap-4 p-4 rounded-xl bg-os-card border border-os-border hover:border-os-accent/30 transition-all group">
                <div className="text-2xl">{CATEGORY_ICONS[d.category] || "⚡"}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{d.title}</div>
                  <div className="text-os-muted text-xs mt-0.5">{formatDate(d.created_at)}</div>
                </div>
                {d.confidence_score && (
                  <div className={cn("font-mono text-sm font-600", getConfidenceColor(d.confidence_score))}>
                    {Math.round(d.confidence_score)}%
                  </div>
                )}
                <div className={cn("px-2.5 py-1 rounded-lg border text-xs font-medium", STATUS_COLORS[d.status])}>
                  {STATUS_LABELS[d.status]}
                </div>
                <ArrowRight size={14} className="text-os-muted group-hover:text-os-glow group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
