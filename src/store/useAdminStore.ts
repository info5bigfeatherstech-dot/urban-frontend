import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { safeLocalStorage } from "./safeStorage";

export interface AdminUser {
  email: string;
  name: string;
  role: string;
}

interface AdminState {
  isAuthenticated: boolean;
  admin: AdminUser | null;
  _hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setAuth: (admin: AdminUser) => void;
  logout: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      admin: null,
      _hasHydrated: false,
      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),
      setAuth: (admin) => {
        set({ isAuthenticated: true, admin });
      },
      logout: () => {
        if (typeof window !== "undefined") {
          try {
            window.localStorage.removeItem("urbannest_admin_token");
          } catch {
            // Ignore storage errors
          }
        }
        set({ isAuthenticated: false, admin: null });
      },
    }),
    {
      name: "urbannest-admin-auth",
      storage: createJSONStorage(() => safeLocalStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
