import { useState } from "react"
import { useNavigate } from "react-router-dom"

function AdminLogin() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("http://localhost:5000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      })

      const data = await res.json()

      if (data.token) {
        localStorage.setItem("adminToken", data.token)
        navigate("/admin")
      } else {
        setError(data.error || "Invalid credentials")
      }
    } catch {
      setError("Could not connect to server")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      fontFamily: "system-ui, sans-serif",
      display: "flex",
      flexDirection: "column"
    }}>

      {/* Top gradient header */}
      <div style={{
        background: "linear-gradient(135deg, #1a1a1a, #222)",
        padding: "60px 24px 80px",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Decorative circles */}
        <div style={{
          position: "absolute",
          top: "-40px", right: "-40px",
          width: "180px", height: "180px",
          borderRadius: "50%",
          background: "rgba(255,107,0,0.06)"
        }} />
        <div style={{
          position: "absolute",
          bottom: "-20px", left: "-20px",
          width: "120px", height: "120px",
          borderRadius: "50%",
          background: "rgba(255,107,0,0.04)"
        }} />

        <div style={{ position: "relative" }}>
          {/* Logo */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "52px",
            height: "52px",
            borderRadius: "16px",
            background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
            marginBottom: "16px",
            boxShadow: "0 4px 20px rgba(255,107,0,0.3)"
          }}>
            <span style={{ fontSize: "24px" }}>👨‍🍳</span>
          </div>

          <p style={{
            fontSize: "11px",
            color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase",
            letterSpacing: "2px",
            fontWeight: 600,
            margin: "0 0 6px"
          }}>
            Kitchen Portal
          </p>
          <h1 style={{
            fontSize: "30px",
            fontWeight: 800,
            color: "white",
            margin: "0 0 6px",
            lineHeight: 1.1
          }}>
            Welcome back
          </h1>
          <p style={{
            fontSize: "13px",
            color: "rgba(255,255,255,0.3)",
            margin: 0
          }}>
            Sign in to access the dashboard
          </p>
        </div>
      </div>

      {/* Form card */}
      <div style={{ padding: "0 16px", marginTop: "-32px", position: "relative", zIndex: 10 }}>
        <div style={{
          background: "#161616",
          borderRadius: "24px",
          padding: "28px 20px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          borderLeft: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.4)"
        }}>

          {/* Error */}
          {error && (
            <div style={{
              background: "rgba(239,68,68,0.08)",
              borderTop: "1px solid rgba(239,68,68,0.2)",
              borderRight: "1px solid rgba(239,68,68,0.2)",
              borderBottom: "1px solid rgba(239,68,68,0.2)",
              borderLeft: "1px solid rgba(239,68,68,0.2)",
              borderRadius: "12px",
              padding: "10px 14px",
              marginBottom: "20px",
              textAlign: "center"
            }}>
              <p style={{ color: "#ef4444", fontSize: "13px", fontWeight: 500, margin: 0 }}>
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleLogin}>

            {/* Username */}
            <div style={{ marginBottom: "14px" }}>
              <p style={{
                fontSize: "10px",
                color: "rgba(255,255,255,0.3)",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                fontWeight: 600,
                margin: "0 0 8px"
              }}>
                Username
              </p>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "rgba(255,255,255,0.04)",
                borderTop: "1px solid rgba(255,255,255,0.08)",
                borderRight: "1px solid rgba(255,255,255,0.08)",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                borderLeft: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "14px",
                padding: "0 14px"
              }}>
                <span style={{ fontSize: "16px", opacity: 0.4 }}>👤</span>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "14px 0",
                    background: "transparent",
                    borderTop: "none",
                    borderRight: "none",
                    borderBottom: "none",
                    borderLeft: "none",
                    color: "white",
                    fontSize: "14px",
                    outline: "none",
                    fontFamily: "system-ui, sans-serif"
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: "24px" }}>
              <p style={{
                fontSize: "10px",
                color: "rgba(255,255,255,0.3)",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                fontWeight: 600,
                margin: "0 0 8px"
              }}>
                Password
              </p>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "rgba(255,255,255,0.04)",
                borderTop: "1px solid rgba(255,255,255,0.08)",
                borderRight: "1px solid rgba(255,255,255,0.08)",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                borderLeft: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "14px",
                padding: "0 14px"
              }}>
                <span style={{ fontSize: "16px", opacity: 0.4 }}>🔒</span>
                <input
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "14px 0",
                    background: "transparent",
                    borderTop: "none",
                    borderRight: "none",
                    borderBottom: "none",
                    borderLeft: "none",
                    color: "white",
                    fontSize: "14px",
                    outline: "none",
                    fontFamily: "system-ui, sans-serif"
                  }}
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: "16px",
                background: loading
                  ? "rgba(255,107,0,0.4)"
                  : "linear-gradient(135deg, #ff6b00, #ff9a3c)",
                color: "white",
                fontWeight: 800,
                fontSize: "15px",
                borderTop: "none",
                borderRight: "none",
                borderBottom: "none",
                borderLeft: "none",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 4px 20px rgba(255,107,0,0.3)",
                transition: "all 0.2s",
                letterSpacing: "0.3px"
              }}
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>

          </form>

        </div>

        {/* Footer */}
        <p style={{
          textAlign: "center",
          fontSize: "11px",
          color: "rgba(255,255,255,0.15)",
          marginTop: "20px"
        }}>
          HEISS Restaurant Management System
        </p>
      </div>
    </div>
  )
}

export default AdminLogin