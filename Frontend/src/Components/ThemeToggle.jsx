import { useTheme } from "../context/ThemeContext";
import { Moon, Sun, Laptop } from "lucide-react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const iconColor = theme === "dark" ? "#fff" : "#000";

  return (
    <div className="flex items-center gap-2 px-2">
      <button
        onClick={() => setTheme("light")}
        className={`p-2 rounded-full hover:bg-muted transition-colors ${
          theme === "light" ? "bg-muted" : ""
        }`}
        aria-label="Light mode"
      >
        <Sun className="w-5 h-5" color={iconColor} />
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={`p-2 rounded-full hover:bg-muted transition-colors ${
          theme === "dark" ? "bg-muted" : ""
        }`}
        aria-label="Dark mode"
      >
        <Moon className="w-5 h-5" color={iconColor} />
      </button>
      <button
        onClick={() => setTheme("system")}
        className={`p-2 rounded-full hover:bg-muted transition-colors ${
          theme === "system" ? "bg-muted" : ""
        }`}
        aria-label="System mode"
      >
        <Laptop className="w-5 h-5" color={iconColor} />
      </button>
    </div>
  );
}
