"use client";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "@/lib/store";

function ErrorToast() {
  const { loginError, clearLoginError } = useAuthStore();
  
  useEffect(() => {
    if (!loginError) return;
    const t = setTimeout(() => clearLoginError(), 8000);
    return () => clearTimeout(t);
  }, [loginError]);

  return (
    <div style={{
      position: "fixed",
      top: 100,
      right: 24,
      zIndex: 9999,
      background: "#1a0f1f",
      border: "1px solid #ef4444",
      color: "#fca5a5",
      padding: "16px 20px",
      borderRadius: 14,
      fontSize: 15,
      fontFamily: "'DM Sans', sans-serif",
      fontWeight: 500,
      boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
      display: "flex",
      alignItems: "center",
      gap: 10,
      maxWidth: 320,
      transition: loginError ? "none" : "opacity 0.4s, transform 0.4s",
      opacity: loginError ? 1 : 0,
      transform: loginError ? "translateY(0)" : "translateY(-8px)",
      pointerEvents: loginError ? "auto" : "none",
    }}>
      <span style={{ fontSize: 18, lineHeight: 1 }}>❌</span>
      <span>{loginError}</span>
      <button
        onClick={() => clearLoginError()}
        style={{ marginLeft: "auto", background: "none", border: "none", color: "#f87171", cursor: "pointer", fontSize: 18, lineHeight: 1, padding: "0 0 0 8px" }}>
        ×
      </button>
    </div>
  );
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ErrorToast />
      <Toaster
        position="top-right"
        containerStyle={{ top: 100 }}
        toastOptions={{
          duration: 5000,
          style: {
            background: "#13131f",
            color: "#e2e8f0",
            border: "1px solid #1e1e2e",
            fontFamily: "'DM Sans', sans-serif",
          },
        }}
      />
    </>
  );
}