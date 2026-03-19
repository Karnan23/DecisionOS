"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Brain, Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "@/lib/store";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, isAuthenticated, loadFromStorage, setLoginError, clearLoginError } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => { loadFromStorage(); }, []);
  useEffect(() => { if (isAuthenticated){ clearLoginError(); router.replace("/dashboard"); } }, [isAuthenticated]);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (err: any) {
      setLoginError("No account found. Please create an account first!");
    }
  };

  return (
    <div className="min-h-screen bg-os-bg grid-bg flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg bg-os-accent flex items-center justify-center">
              <Brain size={18} className="text-white" />
            </div>
            <span className="font-display font-700 text-xl">DecisionOS</span>
          </div>
          <h1 className="font-display text-3xl font-700 mb-2">Welcome back</h1>
          <p className="text-os-muted">Sign in to your decision intelligence system</p>
        </div>

        <div className="p-8 rounded-2xl bg-os-card border border-os-border shadow-card">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit)(e); }}
            className="space-y-5"
          >
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input {...register("email")}
                type="email" placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
              />
              {errors.email && <p className="text-os-danger text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <input {...register("password")}
                  type={showPassword ? "text" : "password"} placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm pr-12"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-os-muted hover:text-os-text transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-os-danger text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full py-3 rounded-xl bg-os-accent hover:bg-os-accent-dim disabled:opacity-50 text-white font-medium transition-all flex items-center justify-center gap-2 shadow-glow">
              {isLoading ? <><Loader2 size={16} className="animate-spin" /> Signing in...</> : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-center text-os-muted text-sm mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-os-glow hover:text-os-text transition-colors">Create one free</Link>
        </p>
      </motion.div>
    </div>
  );
}