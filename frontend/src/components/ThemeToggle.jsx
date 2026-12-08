import { useEffect, useState } from "react";

const themeKey = "shopcore-theme";

function savedTheme() {
  try {
    const value = localStorage.getItem(themeKey);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#151f19" : "#f8f6f1");
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      const next = savedTheme() || (system.matches ? "dark" : "light");
      applyTheme(next);
      setTheme(next);
    }
    system.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      // The current page can still change theme when browser storage is blocked.
    }
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Dark mode"
      aria-pressed={theme === "dark"} title={theme === "dark" ? "Use light mode" : "Use dark mode"}>
      <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
    </button>
  );
}
