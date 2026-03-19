"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Filter, Plus, ArrowRight, Brain } from "lucide-react";
import api from "@/lib/api";
import DashboardLayout from "@/app/dashboard/layout";
import { DecisionCategory, DecisionListItem, DecisionStatus } from "@/types";
import { cn, formatDate, STATUS_LABELS, STATUS_COLORS, CATEGORY_ICONS, CATEGORY_LABELS, getConfidenceColor } from "@/lib/utils";

const STATUSES = ["all", "draft", "analyzed", "decided", "in_progress", "completed"];
const CATEGORIES = ["all", "career", "financial", "product", "hiring", "marketing", "strategy", "personal", "other"];

export default function HistoryPage() {
  const [decisions, setDecisions] = useState<DecisionListItem[]>([]);
  const [filtered, setFiltered] = useState<DecisionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    api.get("/decisions?limit=100").then(r => {
      setDecisions(r.data);
      setFiltered(r.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let f = decisions;
    if (search) f = f.filter(d => d.title.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== "all") f = f.filter(d => d.status === statusFilter);
    if (categoryFilter !== "all") f = f.filter(d => d.category === categoryFilter);
    setFiltered(f);
  }, [search, statusFilter, categoryFilter, decisions]);

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-700 mb-1">Decision History</h1>
            <p className="text-os-muted">{decisions.length} decisions in your memory</p>
          </div>
          <Link href="/decisions/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent hover:bg-os-accent-dim text-white font-medium transition-all shadow-glow text-sm">
            <Plus size={16} /> New
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-os-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search decisions..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-os-card border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
            />
          </div>

          {/* Status filter */}
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-os-card border border-os-border text-os-text focus:outline-none focus:border-os-accent transition-colors text-sm">
            {STATUSES.map(s => <option key={s} value={s}>{s === "all" ? "All Statuses" : STATUS_LABELS[s as DecisionStatus] || s}</option>)}
          </select>

          {/* Category filter */}
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-os-card border border-os-border text-os-text focus:outline-none focus:border-os-accent transition-colors text-sm">
            {CATEGORIES.map(c => <option key={c} value={c}>{c === "all" ? "All Categories" : CATEGORY_LABELS[c as DecisionCategory] || c}</option>)}
          </select>
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => <div key={i} className="h-16 rounded-xl bg-os-card border border-os-border animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-dashed border-os-border">
            <Brain size={36} className="text-os-muted mx-auto mb-3" />
            <p className="text-os-muted mb-2">{decisions.length === 0 ? "No decisions yet" : "No results found"}</p>
            {decisions.length === 0 && (
              <Link href="/decisions/new" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent text-white text-sm font-medium mt-4 shadow-glow">
                <Plus size={14} /> Make your first decision
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Link href={`/decisions/${d.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl bg-os-card border border-os-border hover:border-os-accent/30 transition-all group">
                  <div className="text-xl">{CATEGORY_ICONS[d.category] || "⚡"}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{d.title}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-os-muted text-xs">{formatDate(d.created_at)}</span>
                      {d.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className="text-xs text-os-muted bg-os-border/50 px-1.5 py-0.5 rounded">{tag}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {d.confidence_score && (
                      <span className={cn("font-mono text-sm font-600", getConfidenceColor(d.confidence_score))}>
                        {Math.round(d.confidence_score)}%
                      </span>
                    )}
                    {d.outcome_rating && (
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(n => (
                          <div key={n} className={cn("w-2 h-2 rounded-full", n <= d.outcome_rating! ? "bg-os-warning" : "bg-os-border")} />
                        ))}
                      </div>
                    )}
                    <span className={cn("px-2.5 py-1 rounded-lg border text-xs font-medium hidden sm:block", STATUS_COLORS[d.status])}>
                      {STATUS_LABELS[d.status]}
                    </span>
                    <ArrowRight size={14} className="text-os-muted group-hover:text-os-glow group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
