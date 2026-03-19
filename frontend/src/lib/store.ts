import { create } from "zustand";
import { User } from "@/types";
import api from "@/lib/api";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginError: string;
  setLoginError: (msg: string) => void;
  clearLoginError: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
  loadFromStorage: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false,
  loginError: "",

  setLoginError: (msg) => set({ loginError: msg }),
  clearLoginError: () => set({ loginError: "" }),

  loadFromStorage: () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("dos_token");
    const userStr = localStorage.getItem("dos_user");
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        set({ token, user, isAuthenticated: true });
      } catch {
        localStorage.removeItem("dos_token");
        localStorage.removeItem("dos_user");
      }
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("dos_token", data.access_token);
      localStorage.setItem("dos_user", JSON.stringify(data.user));
      set({ token: data.access_token, user: data.user, isAuthenticated: true, loginError: "", isLoading: false });
    } catch {
      set({ isLoading: false, loginError: "No account found. Please create an account first!" });
      throw new Error("login_failed");
    }
  },

  register: async (email, name, password) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post("/auth/register", { email, name, password });
      localStorage.setItem("dos_token", data.access_token);
      localStorage.setItem("dos_user", JSON.stringify(data.user));
      set({ token: data.access_token, user: data.user, isAuthenticated: true, isLoading: false });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem("dos_token");
    localStorage.removeItem("dos_user");
    set({ token: null, user: null, isAuthenticated: false });
  },

  updateUser: (data) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...data };
    localStorage.setItem("dos_user", JSON.stringify(updated));
    set({ user: updated });
  },
}));