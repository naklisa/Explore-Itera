"use client";

import { createContext, useCallback, useContext, useEffect } from "react";

const STORAGE_KEY = "itera-expo-theme";

interface ThemeContextValue {
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const syncFromSystem = () => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === "dark" || stored === "light") return;
      } catch {
        // ignore storage restrictions
      }
      document.documentElement.classList.toggle("dark", mediaQuery.matches);
    };

    syncFromSystem();
    mediaQuery.addEventListener("change", syncFromSystem);
    return () => mediaQuery.removeEventListener("change", syncFromSystem);
  }, []);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const nextIsDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextIsDark);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextIsDark ? "dark" : "light");
    } catch {
      // ignore storage restrictions
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
