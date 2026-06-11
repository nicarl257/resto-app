import { FaChevronRight, FaPalette, FaUserCircle } from "react-icons/fa"
import { useNavigate } from "react-router-dom"
import ThemeToggle from "../components/ThemeToggle"
import { useTheme } from "../context/ThemeContext"

function SettingsPage() {
  const navigate = useNavigate()
  const { isLight } = useTheme()

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--theme-page-bg)",
      color: "var(--theme-text)",
      fontFamily: "system-ui, sans-serif",
      padding: "48px 16px 110px"
    }}>
      <div style={{ maxWidth: "520px", margin: "0 auto" }}>
        <p style={{
          fontSize: "11px",
          color: "var(--theme-text-muted)",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          fontWeight: 800,
          margin: "0 0 8px"
        }}>
          Preferences
        </p>
        <h1 style={{
          fontSize: "30px",
          lineHeight: 1.1,
          fontWeight: 900,
          color: "var(--theme-text)",
          margin: "0 0 24px"
        }}>
          Settings
        </h1>

        <section style={{
          background: "var(--theme-surface)",
          border: "1px solid var(--theme-border)",
          borderRadius: "18px",
          padding: "18px",
          boxShadow: isLight
            ? "0 12px 32px rgba(31,41,55,0.08)"
            : "0 12px 32px rgba(0,0,0,0.34)",
          marginBottom: "14px"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "14px"
          }}>
            <div style={{
              width: "42px",
              height: "42px",
              borderRadius: "14px",
              background: "rgba(255,107,0,0.12)",
              color: "#ff6b00",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}>
              <FaPalette style={{ fontSize: "17px" }} />
            </div>
            <div>
              <h2 style={{
                color: "var(--theme-text)",
                fontSize: "16px",
                fontWeight: 800,
                margin: "0 0 2px"
              }}>
                Appearance
              </h2>
              <p style={{
                color: "var(--theme-text-muted)",
                fontSize: "12px",
                margin: 0
              }}>
                Choose how HEISS looks on this device.
              </p>
            </div>
          </div>

          <ThemeToggle />
        </section>

        <button
          type="button"
          onClick={() => navigate("/account")}
          style={{
            width: "100%",
            background: "var(--theme-surface)",
            border: "1px solid var(--theme-border)",
            borderRadius: "18px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            color: "var(--theme-text)",
            textAlign: "left",
            boxShadow: isLight
              ? "0 10px 28px rgba(31,41,55,0.07)"
              : "0 10px 28px rgba(0,0,0,0.3)"
          }}
        >
          <div style={{
            width: "42px",
            height: "42px",
            borderRadius: "14px",
            background: "var(--theme-soft-surface)",
            color: "#ff6b00",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}>
            <FaUserCircle style={{ fontSize: "18px" }} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: "14px", fontWeight: 800, margin: "0 0 2px" }}>
              Account settings
            </p>
            <p style={{ fontSize: "12px", color: "var(--theme-text-muted)", margin: 0 }}>
              Profile details and account tools.
            </p>
          </div>
          <FaChevronRight style={{ color: "var(--theme-text-muted)", fontSize: "12px" }} />
        </button>
      </div>
    </div>
  )
}

export default SettingsPage
