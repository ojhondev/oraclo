import { Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { cx } from "./ui";

type Theme = "light" | "dark" | "system";
const KEY = "archray-tema";
const system = window.matchMedia("(prefers-color-scheme: dark)");

const read = (): Theme => {
  const t = localStorage.getItem(KEY);
  return t === "light" || t === "dark" ? t : "system";
};
/** Aplica o tema escolhido; "Sistema" acompanha o Windows. */
export function applyTheme() {
  const t = read();
  document.documentElement.classList.toggle("dark", t === "dark" || (t === "system" && system.matches));
}
system.addEventListener("change", applyTheme);

const OPTIONS = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
] as const;

export function ThemeSwitcher({ compact }: { compact?: boolean }) {
  const [theme, setTheme] = useState(read);
  return (
    <div role="radiogroup" aria-label="Aparência" className={cx("grid gap-0.5 bg-muted p-0.5 dark:bg-background", compact ? "rounded-xl" : "grid-cols-3 rounded-full")}>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          aria-label={label}
          title={`Aparência: ${label.toLowerCase()}`}
          onClick={() => {
            localStorage.setItem(KEY, value);
            setTheme(value);
            applyTheme();
          }}
          className={cx("flex h-7 items-center justify-center gap-1 rounded-full text-[12px] transition-colors", theme === value ? "bg-card text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground")}
        >
          <Icon className="size-3.5" />
          {!compact && label}
        </button>
      ))}
    </div>
  );
}
