import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTheme } from "../context/ThemeContext"

export default function GuestAuthSheet({ onClose, onGuestSuccess }) {
  const { isLight } = useTheme()
  const navigate = useNavigate()

  const [mode, setMode] = useState("choose") // "choose" | "guest"
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // ── Theme tokens ──
  const overlayBg    = "rgba(0,0,0,0.75)"
  const sheetBg      = isLight ? "#fffaf2" : "#1a1a1a"
  const titleColor   = isLight ? "#1f2937" : "white"
  const subColor     = isLight ? "rgba(31,41,55,0.45)" : "rgba(255,255,255,0.35)"
  const dividerColor = isLight ? "rgba(31,41,55,0.08)" : "rgba(255,255,255,0.06)"
  const inputBg      = isLight ? "rgba(31,41,55,0.05)" : "rgba(255,255,255,0.05)"
  const inputBorder  = isLight ? "rgba(31,41,55,0.12)" : "rgba(255,255,255,0.08)"
  const inputColor   = isLight ? "#1f2937" : "white"
  const labelColor   = isLight ? "rgba(31,41,55,0.45)" : "rgba(255,255,255,0.3)"
  const secondaryBg  = isLight ? "rgba(31,41,55,0.05)" : "rgba(255,255,255,0.05)"
  const secondaryBorder = isLight ? "rgba(31,41,55,0.1)" : "rgba(255,255,255,0.08)"
  const secondaryColor  = isLight ? "rgba(31,41,55,0.6)" : "rgba(255,255,255,0.5)"
  const handleColor  = isLight ? "rgba(31,41,55,0.15)" : "rgba(255,255,255,0.12)"

  const handleGuestSubmit = async () => {
    setError("")
    if (!name.trim()) return setError("Please enter your name")
    if (!phone.trim()) return setError("Please enter your phone number")
    if (phone.trim().length < 8) return setError("Enter a valid phone number")

    setLoading(true)
    try {
      const res = await fetch("http://localhost:5000/api/auth/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() })
      })

      const data = await res.json()

      if (!res.ok) return setError(data.error || "Could not create guest session")

      // Store guest session in localStorage
      localStorage.setItem("guestToken", data.token)
      localStorage.setItem("guestUser", JSON.stringify(data.user))

      onGuestSuccess(data.token, data.user)

    } catch {
      setError("Could not connect to server")
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    flex: 1,
    padding: "14px 0",
    background: "transparent",
    border: "none",
    color: inputColor,
    fontSize: "14px",
    outline: "none",
    fontFamily: "system-ui, sans-serif",
    width: "100%"
  }

  const fieldWrap = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: inputBg,
    border: `1px solid ${inputBorder}`,
    borderRadius: "14px",
    padding: "0 14px",
    marginBottom: "12px"
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: overlayBg,
          zIndex: 200,
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)"
        }}
      />

      {/* Sheet */}
      <div style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 201,
        background: sheetBg,
        borderRadius: "24px 24px 0 0",
        padding: "12px 20px 40px",
        fontFamily: "system-ui, sans-serif",
        boxShadow: "0 -8px 40px rgba(0,0,0,0.3)"
      }}>

        {/* Handle bar */}
        <div style={{
          width: "36px",
          height: "4px",
          borderRadius: "2px",
          background: handleColor,
          margin: "0 auto 20px"
        }} />

        {/* ── CHOOSE MODE ── */}
        {mode === "choose" && (
          <>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>🍽️</div>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: titleColor, margin: "0 0 6px" }}>
                Almost there!
              </h2>
              <p style={{ fontSize: "13px", color: subColor, margin: 0 }}>
                Choose how you'd like to place your order
              </p>
            </div>

            {/* Continue as Guest */}
            <button
              onClick={() => setMode("guest")}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
                color: "white",
                fontWeight: 800,
                fontSize: "15px",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(255,107,0,0.3)",
                marginBottom: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px"
              }}
            >
              <span>👤</span> Continue as Guest
            </button>

            {/* Divider */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              margin: "16px 0"
            }}>
              <div style={{ flex: 1, height: "1px", background: dividerColor }} />
              <span style={{ fontSize: "11px", color: subColor, fontWeight: 500 }}>or</span>
              <div style={{ flex: 1, height: "1px", background: dividerColor }} />
            </div>

            {/* Log In */}
            <button
              onClick={() => navigate("/login")}
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: "16px",
                background: secondaryBg,
                color: titleColor,
                fontWeight: 700,
                fontSize: "14px",
                border: `1px solid ${secondaryBorder}`,
                cursor: "pointer",
                marginBottom: "10px"
              }}
            >
              Log In to My Account
            </button>

            {/* Sign Up */}
            <button
              onClick={() => navigate("/signup")}
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: "16px",
                background: "transparent",
                color: "#ff6b00",
                fontWeight: 700,
                fontSize: "14px",
                border: "1px solid rgba(255,107,0,0.25)",
                cursor: "pointer"
              }}
            >
              Create an Account
            </button>

            {/* Guest note */}
            <p style={{
              textAlign: "center",
              fontSize: "11px",
              color: subColor,
              margin: "16px 0 0"
            }}>
              Guest sessions expire after 2 days
            </p>
          </>
        )}

        {/* ── GUEST FORM MODE ── */}
        {mode === "guest" && (
          <>
            {/* Back */}
            <button
              onClick={() => { setMode("choose"); setError("") }}
              style={{
                background: "none",
                border: "none",
                color: subColor,
                fontSize: "13px",
                cursor: "pointer",
                padding: "0 0 16px",
                display: "flex",
                alignItems: "center",
                gap: "6px"
              }}
            >
              ← Back
            </button>

            <h2 style={{ fontSize: "20px", fontWeight: 800, color: titleColor, margin: "0 0 4px" }}>
              Quick Setup
            </h2>
            <p style={{ fontSize: "13px", color: subColor, margin: "0 0 20px" }}>
              Just your name and number — that's it
            </p>

            {/* Error */}
            {error && (
              <div style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: "12px",
                padding: "10px 14px",
                marginBottom: "16px"
              }}>
                <p style={{ color: "#ef4444", fontSize: "13px", margin: 0 }}>{error}</p>
              </div>
            )}

            {/* Name */}
            <p style={{ fontSize: "10px", color: labelColor, textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 600, margin: "0 0 8px" }}>
              Your Name
            </p>
            <div style={fieldWrap}>
              <span style={{ fontSize: "16px", opacity: 0.4 }}>👤</span>
              <input
                type="text"
                placeholder="e.g. John"
                value={name}
                onChange={e => setName(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Phone */}
            <p style={{ fontSize: "10px", color: labelColor, textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 600, margin: "0 0 8px" }}>
              Phone Number
            </p>
            <div style={fieldWrap}>
              <span style={{ fontSize: "16px", opacity: 0.4 }}>📱</span>
              <input
                type="tel"
                placeholder="e.g. +25779123456"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Submit */}
            <button
              onClick={handleGuestSubmit}
              disabled={loading}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: "16px",
                background: loading ? "rgba(255,107,0,0.4)" : "linear-gradient(135deg, #ff6b00, #ff9a3c)",
                color: "white",
                fontWeight: 800,
                fontSize: "15px",
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 4px 20px rgba(255,107,0,0.3)",
                marginTop: "4px"
              }}
            >
              {loading ? "Setting up..." : "Place My Order →"}
            </button>

            <p style={{
              textAlign: "center",
              fontSize: "11px",
              color: subColor,
              margin: "14px 0 0"
            }}>
              Your session will be active for 2 days
            </p>
          </>
        )}

      </div>
    </>
  )
}