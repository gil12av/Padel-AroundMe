import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createElement } from "react";

export type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggle: () => {},
});

function resolveInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem("padel-theme") as Theme | null;
    if (stored === "light" || stored === "dark") return stored;
    // Respect the OS preference on first visit
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(resolveInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("padel-theme", theme);
    } catch {
      // ignore quota errors in private browsing
    }
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return createElement(ThemeContext.Provider, { value: { theme, toggle } }, children);
}

export const useTheme = () => useContext(ThemeContext);
