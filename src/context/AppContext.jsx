import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AppContext = createContext(undefined);

export function AppProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === "undefined") return "light";
    return localStorage.getItem("theme") ||
      (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  });

  const [timeFormat, setTimeFormatState] = useState(() => {
    if (typeof window === "undefined") return "12";
    return localStorage.getItem("timeFormat") || "12";
  });

  const [hasSeenTutorial, setHasSeenTutorial] = useState(() =>
    typeof window !== "undefined" && localStorage.getItem("hasSeenTutorial") === "1"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("timeFormat", timeFormat);
  }, [timeFormat]);

  const toggleTheme = () => setThemeState((t) => (t === "light" ? "dark" : "light"));
  
  const markTutorialSeen = () => {
    localStorage.setItem("hasSeenTutorial", "1");
    setHasSeenTutorial(true);
  };

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      setTheme: setThemeState,
      timeFormat,
      setTimeFormat: setTimeFormatState,
      hasSeenTutorial,
      markTutorialSeen,
    }),
    [theme, timeFormat, hasSeenTutorial]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within <AppProvider>");
  return ctx;
}