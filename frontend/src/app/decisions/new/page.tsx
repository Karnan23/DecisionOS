"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, ArrowRight, ArrowLeft, Loader2, Brain } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import DashboardLayout from "@/app/dashboard/layout";
import { CATEGORY_LABELS, FRAMEWORKS } from "@/lib/utils";

const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

const STEPS = ["Decision", "Options", "Context", "AI Settings"];

export default function NewDecisionPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "other",
    options: [
      { id: "A", title: "", description: "" },
      { id: "B", title: "", description: "" },
    ],
    constraints: [""],
    goals: [""],
    context: "",
    tags: [""],
    framework: "auto",
  });

  const update = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const updateOption = (index: number, field: string, value: string) => {
    const updated = [...form.options];
    updated[index] = { ...updated[index], [field]: value };
    update("options", updated);
  };

  const addOption = () => {
    const ids = "ABCDEFGHIJKLMN";
    update("options", [...form.options, { id: ids[form.options.length] || String(form.options.length + 1), title: "", description: "" }]);
  };

  const removeOption = (i: number) => {
    if (form.options.length <= 2) return;
    update("options", form.options.filter((_, idx) => idx !== i));
  };

  const updateList = (key: "constraints" | "goals" | "tags", index: number, value: string) => {
    const updated = [...form[key]];
    updated[index] = value;
    update(key, updated);
  };

  const addListItem = (key: "constraints" | "goals" | "tags") => update(key, [...form[key], ""]);
  const removeListItem = (key: "constraints" | "goals" | "tags", index: number) => {
    if (form[key].length <= 1) return;
    update(key, form[key].filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        category: form.category,
        options: form.options.filter(o => o.title.trim()),
        constraints: form.constraints.filter(Boolean),
        goals: form.goals.filter(Boolean),
        context: form.context,
        tags: form.tags.filter(Boolean),
      };
      const { data } = await api.post("/decisions", payload);

      toast.success("Decision created! Running AI analysis...");

      // Immediately trigger analysis
      await api.post(`/decisions/${data.id}/analyze`, { framework: form.framework });
      toast.success("Analysis complete!");
      router.push(`/decisions/${data.id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const canNext = () => {
    if (step === 0) return form.title.trim().length >= 3;
    if (step === 1) return form.options.filter(o => o.title.trim()).length >= 2;
    return true;
  };

  return (
    <DashboardLayout>
      <div className="p-8 max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-700 mb-2">New Decision</h1>
          <p className="text-os-muted">Structure your thinking. Let AI reason with you.</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-700 transition-all ${
                i < step ? "bg-os-success text-white" : i === step ? "bg-os-accent text-white shadow-glow" : "bg-os-border text-os-muted"
              }`}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${i === step ? "text-os-text" : "text-os-muted"}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? "bg-os-success/40" : "bg-os-border"}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }} className="space-y-5">

            {/* Step 0: Decision basics */}
            {step === 0 && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Decision Title *</label>
                  <input value={form.title} onChange={e => update("title", e.target.value)}
                    placeholder="e.g. Should I take this job offer?"
                    className="w-full px-4 py-3 rounded-xl bg-os-card border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea value={form.description} onChange={e => update("description", e.target.value)}
                    rows={3} placeholder="Briefly describe the situation..."
                    className="w-full px-4 py-3 rounded-xl bg-os-card border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select value={form.category} onChange={e => update("category", e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-os-card border border-os-border text-os-text focus:outline-none focus:border-os-accent transition-colors text-sm">
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </>
            )}

            {/* Step 1: Options */}
            {step === 1 && (
              <>
                <p className="text-os-muted text-sm">List all the options you&apos;re considering (minimum 2)</p>
                <div className="space-y-3">
                  {form.options.map((opt, i) => (
                    <div key={i} className="p-4 rounded-xl bg-os-card border border-os-border">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-full bg-os-accent/20 text-os-glow text-xs font-700 flex items-center justify-center">{opt.id}</div>
                        <span className="text-xs text-os-muted font-medium">Option {opt.id}</span>
                        {form.options.length > 2 && (
                          <button onClick={() => removeOption(i)} className="ml-auto text-os-muted hover:text-os-danger transition-colors">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                      <input value={opt.title} onChange={e => updateOption(i, "title", e.target.value)}
                        placeholder={`Option ${opt.id} title`}
                        className="w-full px-3 py-2 rounded-lg bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm mb-2"
                      />
                      <input value={opt.description} onChange={e => updateOption(i, "description", e.target.value)}
                        placeholder="Brief description (optional)"
                        className="w-full px-3 py-2 rounded-lg bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
                      />
                    </div>
                  ))}
                </div>
                {form.options.length < 6 && (
                  <button onClick={addOption} className="flex items-center gap-2 text-os-muted hover:text-os-glow text-sm transition-colors">
                    <Plus size={14} /> Add another option
                  </button>
                )}
              </>
            )}

            {/* Step 2: Context */}
            {step === 2 && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Goals</label>
                  <p className="text-os-muted text-xs mb-3">What are you trying to achieve?</p>
                  {form.goals.map((g, i) => (
                    <div key={i} className="flex items-center gap-2 mb-2">
                      <input value={g} onChange={e => updateList("goals", i, e.target.value)}
                        placeholder="e.g. Maximize salary growth"
                        className="flex-1 px-3 py-2 rounded-lg bg-os-card border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
                      />
                      <button onClick={() => removeListItem("goals", i)} className="text-os-muted hover:text-os-danger transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                  <button onClick={() => addListItem("goals")} className="flex items-center gap-1.5 text-os-muted hover:text-os-glow text-xs transition-colors mt-1">
                    <Plus size={12} /> Add goal
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Constraints</label>
                  <p className="text-os-muted text-xs mb-3">What limits your options?</p>
                  {form.constraints.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 mb-2">
                      <input value={c} onChange={e => updateList("constraints", i, e.target.value)}
                        placeholder="e.g. Must be remote-friendly"
                        className="flex-1 px-3 py-2 rounded-lg bg-os-card border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
                      />
                      <button onClick={() => removeListItem("constraints", i)} className="text-os-muted hover:text-os-danger transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                  <button onClick={() => addListItem("constraints")} className="flex items-center gap-1.5 text-os-muted hover:text-os-glow text-xs transition-colors mt-1">
                    <Plus size={12} /> Add constraint
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Additional Context</label>
                  <textarea value={form.context} onChange={e => update("context", e.target.value)}
                    rows={4} placeholder="Any extra context that will help AI reason better about your decision..."
                    className="w-full px-4 py-3 rounded-xl bg-os-card border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm resize-none"
                  />
                </div>
              </>
            )}

            {/* Step 3: AI Settings */}
            {step === 3 && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Analysis Framework</label>
                  <p className="text-os-muted text-xs mb-3">Which framework should the AI use to analyze your options?</p>
                  <div className="space-y-2">
                    {FRAMEWORKS.map(f => (
                      <label key={f.value} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                        form.framework === f.value ? "border-os-accent/50 bg-os-accent/5" : "border-os-border bg-os-card hover:border-os-accent/30"
                      }`}>
                        <input type="radio" name="framework" value={f.value} checked={form.framework === f.value}
                          onChange={e => update("framework", e.target.value)} className="mt-0.5 accent-os-accent" />
                        <div>
                          <div className="text-sm font-medium">{f.label}</div>
                          <div className="text-os-muted text-xs mt-0.5">{f.description}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Summary box */}
                <div className="p-4 rounded-xl border border-os-accent/20 bg-os-accent/5">
                  <div className="flex items-start gap-3">
                    <Brain size={16} className="text-os-glow mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-os-glow">Ready to analyze</div>
                      <div className="text-os-muted text-xs mt-1">
                        DecisionOS will analyze <strong className="text-os-text">{form.options.filter(o => o.title).length} options</strong> using <strong className="text-os-text">{FRAMEWORKS.find(f => f.value === form.framework)?.label}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-os-border">
          <button onClick={() => setStep(s => s - 1)} disabled={step === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-os-muted hover:text-os-text disabled:opacity-30 transition-all text-sm font-medium">
            <ArrowLeft size={15} /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={!canNext()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-os-accent hover:bg-os-accent-dim disabled:opacity-40 text-white font-medium transition-all text-sm shadow-glow">
              Continue <ArrowRight size={15} />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading || !canNext()}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-os-accent hover:bg-os-accent-dim disabled:opacity-40 text-white font-medium transition-all text-sm shadow-glow">
              {loading ? <><Loader2 size={15} className="animate-spin" /> Analyzing...</> : <><Brain size={15} /> Analyze with AI</>}
            </button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
