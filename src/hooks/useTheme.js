import { useState } from "react";

const KEY = "notify-theme";

// Storage can be blocked by the browser, so both reading and writing are guarded
function savedTheme() {
  try {
    return localStorage.getItem(KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export default function useTheme() {
  const [theme, setTheme] = useState(savedTheme);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // The choice still applies until the page is closed
    }
  };

  return [theme, toggle];
}
