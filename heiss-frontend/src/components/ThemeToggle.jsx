import { FaMoon, FaSun } from "react-icons/fa"
import { useTheme } from "../context/ThemeContext"

function ThemeToggle() {
  const { isLight, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      title={isLight ? "Dark theme" : "Light theme"}
      style={{
        position: "fixed",
        right: "18px",
        bottom: "82px",
        zIndex: 60,
        width: "46px",
        height: "46px",
        borderRadius: "50%",
        padding: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: isLight ? "rgba(255,255,255,0.92)" : "rgba(20,20,20,0.88)",
        color: isLight ? "#ff6b00" : "#ffd166",
        border: isLight ? "1px solid rgba(15,15,15,0.12)" : "1px solid rgba(255,255,255,0.12)",
        boxShadow: isLight
          ? "0 10px 30px rgba(31,41,55,0.18)"
          : "0 10px 30px rgba(0,0,0,0.42)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        transition: "transform 0.18s ease, background 0.18s ease, color 0.18s ease"
      }}
    >
      {isLight ? <FaMoon style={{ fontSize: "17px" }} /> : <FaSun style={{ fontSize: "18px" }} />}
    </button>
  )
}

export default ThemeToggle
