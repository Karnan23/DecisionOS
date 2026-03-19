"use client";
import { useState } from "react";
import { Loader2, Save, Key, User, Brain } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import DashboardLayout from "@/app/dashboard/layout";
import { useAuthStore } from "@/lib/store";
import { AI_PROVIDERS } from "@/lib/utils";

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(user?.ai_provider || "groq");
  const [selectedModel, setSelectedModel] = useState(user?.ai_model || "llama-3.3-70b-versatile");

  const models = AI_PROVIDERS.find(p => p.value === selectedProvider)?.models || [];

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch("/auth/me", {
        ai_provider: selectedProvider,
        ai_model: selectedModel,
      });
      updateUser(data);
      toast.success("Settings saved!");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-700 mb-1">Settings</h1>
          <p className="text-os-muted">Configure your DecisionOS preferences</p>
        </div>

        <div className="space-y-6">
          {/* Account */}
          <div className="p-6 rounded-2xl bg-os-card border border-os-border">
            <div className="flex items-center gap-2 mb-4">
              <User size={16} className="text-os-glow" />
              <h2 className="font-display font-600">Account</h2>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-os-muted mb-1">Name</label>
                <div className="px-4 py-2.5 rounded-xl bg-os-surface border border-os-border text-sm text-os-text">{user?.name}</div>
              </div>
              <div>
                <label className="block text-xs text-os-muted mb-1">Email</label>
                <div className="px-4 py-2.5 rounded-xl bg-os-surface border border-os-border text-sm text-os-text">{user?.email}</div>
              </div>
            </div>
          </div>

          {/* AI Provider */}
          <div className="p-6 rounded-2xl bg-os-card border border-os-border">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={16} className="text-os-glow" />
              <h2 className="font-display font-600">AI Provider</h2>
            </div>
            <p className="text-os-muted text-xs mb-4">Choose which AI provider powers your decision analysis. Make sure the API key is set in your backend .env</p>

            <div className="space-y-3 mb-4">
              {AI_PROVIDERS.map(p => (
                <label key={p.value} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedProvider === p.value ? "border-os-accent/50 bg-os-accent/5" : "border-os-border hover:border-os-accent/30"
                }`}>
                  <input type="radio" name="provider" value={p.value} checked={selectedProvider === p.value}
                    onChange={e => { setSelectedProvider(e.target.value); setSelectedModel(AI_PROVIDERS.find(pr => pr.value === e.target.value)?.models[0] || ""); }}
                    className="accent-os-accent"
                  />
                  <div>
                    <div className="text-sm font-medium">{p.label}</div>
                    <div className="text-os-muted text-xs">{p.models.join(", ")}</div>
                  </div>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Default Model</label>
              <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-os-surface border border-os-border text-os-text focus:outline-none focus:border-os-accent transition-colors text-sm">
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          {/* API Keys info */}
          <div className="p-5 rounded-xl border border-os-warning/20 bg-os-warning/5">
            <div className="flex items-start gap-3">
              <Key size={14} className="text-os-warning mt-0.5" />
              <div>
                <div className="text-sm font-medium text-os-warning mb-1">API Keys are stored server-side</div>
                <p className="text-os-muted text-xs leading-relaxed">
                  Add your OPENAI_API_KEY, ANTHROPIC_API_KEY, or GROQ_API_KEY to your backend <code className="font-mono bg-os-border/50 px-1 rounded">.env</code> file. Keys are never exposed to the frontend.
                </p>
              </div>
            </div>
          </div>

          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-os-accent hover:bg-os-accent-dim disabled:opacity-50 text-white font-medium transition-all shadow-glow text-sm">
            {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save Settings</>}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
