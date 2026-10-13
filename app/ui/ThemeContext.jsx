"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";

const ThemeContext = createContext();
const THEME_STORAGE_KEY = "theme";

// The <html> class is the source of truth: the inline script in layout.js sets it
// before first paint (saved choice, else system preference), and toggleTheme updates it.
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

// The server can't know the user's theme. Returning null here makes the hydration
// render match the server HTML; React then re-renders with the real theme.
function getServerSnapshot() {
  return null;
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
  listeners.forEach((listener) => listener());
}

export function ThemeProvider({ children }) {
  const currentTheme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const mounted = currentTheme !== null;
  const theme = currentTheme ?? "light";

  const toggleTheme = useCallback(() => {
    const nextTheme = getSnapshot() === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Storage can be unavailable (private mode); the theme still applies for this visit
    }
    applyTheme(nextTheme);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
