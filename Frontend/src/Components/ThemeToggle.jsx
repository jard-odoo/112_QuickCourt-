import { useTheme } from "../../context/ThemeContext";
import { Moon, Sun, Laptop } from "lucide-react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2 px-2">
      <button
        onClick={() => setTheme("light")}
        className={`p-2 rounded-full hover:bg-muted transition-colors ${
          theme === "light" ? "bg-muted" : ""
        }`}
      >
        <Sun className="w-5 h-5" />
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={`p-2 rounded-full hover:bg-muted transition-colors ${
          theme === "dark" ? "bg-muted" : ""
        }`}
      >
        <Moon className="w-5 h-5" />
      </button>
      <button
        onClick={() => setTheme("system")}
        className={`p-2 rounded-full hover:bg-muted transition-colors ${
          theme === "system" ? "bg-muted" : ""
        }`}
      >
        <Laptop className="w-5 h-5" />
      </button>
    </div>
  );
}
