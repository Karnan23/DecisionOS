"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Zap, Shield, TrendingUp, ArrowRight } from "lucide-react";

const features = [
  { icon: Brain, title: "AI Reasoning Engine", desc: "Multi-provider AI (GPT-4, Claude, Groq) analyzes your options with structured frameworks." },
  { icon: Shield, title: "Decision Memory", desc: "Every decision, reasoning, and outcome stored. Build organizational intelligence over time." },
  { icon: Zap, title: "Auto Framework Selection", desc: "SWOT, Cost-Benefit, Risk Matrix — the AI picks the best framework automatically." },
  { icon: TrendingUp, title: "Outcome Tracking", desc: "Compare predictions vs reality. Learn from every decision to improve future choices." },
];

const steps = [
  { n: "01", title: "Input Your Decision", desc: "Define the decision, list your options, constraints, and goals." },
  { n: "02", title: "AI Analyzes", desc: "The engine scores each option, runs frameworks, and generates reasoning." },
  { n: "03", title: "Choose & Execute", desc: "Pick your option and get a structured action plan automatically." },
  { n: "04", title: "Track & Learn", desc: "Record outcomes. The system gets smarter with every decision." },
];

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  
  return (
    <div className="min-h-screen bg-os-bg text-os-text font-body grid-bg">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-os-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-os-accent flex items-center justify-center">
              <Brain size={16} className="text-white" />
            </div>
            <span className="font-display font-700 text-lg tracking-tight">DecisionOS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-os-muted hover:text-os-text text-sm transition-colors">Sign in</Link>
            <Link href="/register" className="px-4 py-2 rounded-lg bg-os-accent hover:bg-os-accent-dim text-white text-sm font-medium transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-40 pb-24 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-os-accent/5 rounded-full blur-3xl" />
        </div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-os-accent/30 bg-os-accent/10 text-os-glow text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-os-success animate-pulse-slow" />
            AI-Powered Decision Intelligence
          </div>
          <h1 className="font-display text-6xl md:text-7xl font-800 leading-[1.05] mb-6">
            Stop Making Decisions
            <br />
            <span className="text-gradient">Based on Gut Feeling</span>
          </h1>
          <p className="text-os-muted text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            DecisionOS gives you structured AI reasoning, decision memory, and outcome tracking — so every choice is smarter than the last.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/register" className="group flex items-center gap-2 px-6 py-3 rounded-xl bg-os-accent hover:bg-os-accent-dim text-white font-medium transition-all shadow-glow hover:shadow-glow-lg">
              Start Making Better Decisions
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/login" className="px-6 py-3 rounded-xl border border-os-border hover:border-os-accent/40 text-os-muted hover:text-os-text transition-all text-sm font-medium">
              Sign in
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-700 mb-4">Everything you need to decide well</h2>
            <p className="text-os-muted text-lg">Six modules working as one intelligent system.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-os-card border border-os-border hover:border-os-accent/30 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-os-accent/10 flex items-center justify-center mb-4 group-hover:bg-os-accent/20 transition-colors">
                  <f.icon size={18} className="text-os-glow" />
                </div>
                <h3 className="font-display font-600 text-lg mb-2">{f.title}</h3>
                <p className="text-os-muted text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 border-t border-os-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-700 mb-4">The Decision Intelligence Loop</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-6 left-[calc(100%-12px)] w-6 h-px bg-os-border z-10" />
                )}
                <div className="p-5 rounded-2xl bg-os-card border border-os-border">
                  <div className="font-mono text-xs text-os-accent mb-3">{s.n}</div>
                  <h3 className="font-display font-600 mb-2">{s.title}</h3>
                  <p className="text-os-muted text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-os-border">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display text-4xl font-700 mb-4">Ready to build your decision intelligence?</h2>
          <p className="text-os-muted mb-8">Free to start. No credit card required.</p>
          <Link href="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-os-accent hover:bg-os-accent-dim text-white font-medium text-lg transition-all shadow-glow">
            Create your DecisionOS <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-os-border py-8 px-6 text-center text-os-muted text-sm">
        <p>© {new Date().getFullYear()} DecisionOS · Built with AI-assisted reasoning</p>
      </footer>
    </div>
  );
}
