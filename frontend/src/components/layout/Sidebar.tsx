"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brain, LayoutDashboard, Plus, History, Settings, LogOut, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store";
import toast from "react-hot-toast";

const NAV = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/decisions/new", icon: Plus, label: "New Decision" },
  { href: "/history", icon: History, label: "History" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success("Signed out");
    router.push("/");
  };

  return (
    <aside className="w-60 h-screen fixed left-0 top-0 bg-os-surface border-r border-os-border flex flex-col z-40">
      {/* Logo */}
      <div className="p-5 border-b border-os-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-os-accent flex items-center justify-center shadow-glow">
            <Brain size={15} className="text-white" />
          </div>
          <div>
            <div className="font-display font-700 text-sm leading-tight">DecisionOS</div>
            <div className="text-os-muted text-xs">Intelligence System</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                active
                  ? "bg-os-accent/10 text-os-glow border border-os-accent/20"
                  : "text-os-muted hover:text-os-text hover:bg-os-bg"
              )}>
              <Icon size={16} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight size={12} className="text-os-accent" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-os-border">
        <div className="px-3 py-2 mb-1">
          <div className="text-xs font-medium text-os-text truncate">{user?.name}</div>
          <div className="text-xs text-os-muted truncate">{user?.email}</div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-os-muted hover:text-os-danger hover:bg-os-danger/5 transition-all w-full">
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
