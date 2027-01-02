"use client";

import { SunIcon, MoonIcon } from "@/components/icons";

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  try {
    window.localStorage.setItem("theme", next);
  } catch {
    return;
  }
}

export default function ThemeToggleButton() {
  return (
    <button
      type="button"
      aria-label="Toggle theme"
      className="theme-toggle relative w-10 h-10 flex items-center justify-center rounded-full overflow-hidden cursor-pointer transition-colors duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-green"
      onClick={toggleTheme}
    >
      <span className="theme-toggle-sun absolute inset-0 flex items-center justify-center transition-all duration-200 ease-out">
        <SunIcon />
      </span>
      <span className="theme-toggle-moon absolute inset-0 flex items-center justify-center transition-all duration-200 ease-out">
        <MoonIcon />
      </span>
    </button>
  );
}
