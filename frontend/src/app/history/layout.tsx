"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import { useAuthStore } from "@/lib/store";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, loadFromStorage } = useAuthStore();

  useEffect(() => { loadFromStorage(); }, []);
  useEffect(() => { if (!isAuthenticated) router.replace("/login"); }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-os-bg">
      <Sidebar />
      <main className="flex-1 ml-16 min-h-screen overflow-auto">
        {children}
      </main>
    </div>
  );
}
