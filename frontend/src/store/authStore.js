import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      darkMode: true,
      setAuth: (user, token) => set({ user, token }),
      logout: () => {
        localStorage.removeItem("skillsync_token");
        set({ user: null, token: null });
      },
      toggleDarkMode: () =>
        set((state) => {
          const next = !state.darkMode;
          if (next) {
            document.documentElement.classList.remove("light");
          } else {
            document.documentElement.classList.add("light");
          }
          return { darkMode: next };
        }),
    }),
    { name: "skillsync_auth" }
  )
);
