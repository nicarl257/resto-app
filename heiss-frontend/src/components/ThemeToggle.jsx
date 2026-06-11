import { useTheme } from "../context/ThemeContext"

function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const optionStyle = (value) => {
    const active = theme === value

    return {
      flex: 1,
      padding: "12px 14px",
      borderRadius: "12px",
      background: active ? "#ff6b00" : "transparent",
      color: active ? "white" : "var(--theme-text-muted)",
      border: active ? "1px solid #ff6b00" : "1px solid var(--theme-border)",
      fontSize: "14px",
      fontWeight: 800,
      cursor: "pointer",
      transition: "background 0.18s ease, color 0.18s ease, border-color 0.18s ease"
    }
  }

  return (
    <div
      role="group"
      aria-label="Choose app theme"
      style={{
        display: "flex",
        gap: "10px",
        background: "var(--theme-soft-surface)",
        border: "1px solid var(--theme-border)",
        borderRadius: "16px",
        padding: "8px"
      }}
    >
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={theme === "dark"}
        style={optionStyle("dark")}
      >
        Dark theme
      </button>
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={theme === "light"}
        style={optionStyle("light")}
      >
        Light theme
      </button>
    </div>
  )
}

export default ThemeToggle
