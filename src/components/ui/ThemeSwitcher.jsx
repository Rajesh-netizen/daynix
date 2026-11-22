import { useApp } from "../../context/AppContext";
import { Moon, Sun } from "lucide-react";

export default function ThemeSwitcher() {
  const { theme, toggleTheme } = useApp();
  const next = theme === "light" ? "dark" : "light";

  return (
    <button
      id="theme-switcher"
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
      className="p-2 rounded-lg bg-surface border border-border text-text hover:bg-opacity-80 transition-all flex items-center justify-center"
    >
      {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
}