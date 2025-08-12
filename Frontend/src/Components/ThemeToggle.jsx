import { useTheme } from "../context/ThemeContext";
import { Moon, Sun, Laptop } from "lucide-react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  // Colors for icons depending on background
  const getIconColor = (mode) => {
    if (theme === mode) return "#fff"; // White icon for active mode
    return theme === "dark" ? "#d1d5db" : "#374151"; // Gray in dark, darker in light
  };

  const buttonBaseClasses =
    "p-2 rounded-full transition-all duration-200 flex items-center justify-center";
  const activeClasses = "bg-blue-600 hover:bg-blue-700 shadow-md";
  const inactiveClasses =
    "bg-transparent hover:bg-gray-200 dark:hover:bg-gray-700";

  const options = [
    { mode: "light", Icon: Sun, label: "Light mode" },
    { mode: "dark", Icon: Moon, label: "Dark mode" },
    { mode: "system", Icon: Laptop, label: "System mode" },
  ];

  return (
    <div className="flex items-center gap-2 px-2">
      {options.map(({ mode, Icon, label }) => (
        <button
          key={mode}
          onClick={() => setTheme(mode)}
          aria-label={label}
          className={`${buttonBaseClasses} ${
            theme === mode ? activeClasses : inactiveClasses
          }`}
        >
          <Icon className="w-5 h-5" color={getIconColor(mode)} />
        </button>
      ))}
    </div>
  );
}
