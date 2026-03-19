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
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, isLoading, isAuthenticated, loadFromStorage } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => { loadFromStorage(); }, []);
  useEffect(() => { if (isAuthenticated) router.replace("/dashboard"); }, [isAuthenticated]);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data.email, data.name, data.password);
      toast.success("Account created! Welcome to DecisionOS.");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Registration failed");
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
          <h1 className="font-display text-3xl font-700 mb-2">Start your decision intelligence</h1>
          <p className="text-os-muted">Create a free account</p>
        </div>

        <div className="p-8 rounded-2xl bg-os-card border border-os-border shadow-card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input {...register("name")} placeholder="Alex Chen"
                className="w-full px-4 py-3 rounded-xl bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
              />
              {errors.name && <p className="text-os-danger text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input {...register("email")} type="email" placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-os-surface border border-os-border text-os-text placeholder:text-os-muted focus:outline-none focus:border-os-accent transition-colors text-sm"
              />
              {errors.email && <p className="text-os-danger text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <input {...register("password")} type={showPassword ? "text" : "password"} placeholder="Min 8 characters"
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
              {isLoading ? <><Loader2 size={16} className="animate-spin" /> Creating account...</> : "Create account"}
            </button>
          </form>
        </div>

        <p className="text-center text-os-muted text-sm mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-os-glow hover:text-os-text transition-colors">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
