import { useState } from "react"
import { useNavigate } from "react-router-dom"

function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    if (!form.name || !form.email || !form.password || !form.confirm)
      return setError("All fields required")
    if (form.password !== form.confirm)
      return setError("Passwords do not match")
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters")
    setLoading(true)
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password })
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error || "Registration failed")
      localStorage.setItem("token", data.token)
      localStorage.setItem("user", JSON.stringify(data.user))
      navigate("/account")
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
      flexDirection: "column",
      paddingBottom: "100px"
    }}>

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
        padding: "60px 24px 80px",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          position: "absolute",
          top: "-40px", right: "-40px",
          width: "180px", height: "180px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.1)"
        }} />
        <div style={{
          position: "absolute",
          bottom: "-30px", left: "-20px",
          width: "120px", height: "120px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)"
        }} />
        <div style={{ position: "relative" }}>
          <h1 style={{
            fontSize: "36px",
            fontWeight: 800,
            color: "white",
            margin: "0 0 6px",
            letterSpacing: "-0.5px"
          }}>
            HEISS
          </h1>
          <p style={{
            fontSize: "14px",
            color: "rgba(255,255,255,0.7)",
            margin: 0
          }}>
            Create your account 🎉
          </p>
        </div>
      </div>

      {/* Form card */}
      <div style={{
        padding: "0 16px",
        marginTop: "-32px",
        position: "relative",
        zIndex: 10
      }}>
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

          <form onSubmit={handleSubmit}>

            {/* Full Name */}
            <div style={{ marginBottom: "14px" }}>
              <p style={{
                fontSize: "10px",
                color: "rgba(255,255,255,0.3)",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                fontWeight: 600,
                margin: "0 0 8px"
              }}>
                Full Name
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
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={handle}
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

            {/* Email */}
            <div style={{ marginBottom: "14px" }}>
              <p style={{
                fontSize: "10px",
                color: "rgba(255,255,255,0.3)",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                fontWeight: 600,
                margin: "0 0 8px"
              }}>
                Email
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
                <span style={{ fontSize: "16px", opacity: 0.4 }}>✉️</span>
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handle}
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
            <div style={{ marginBottom: "14px" }}>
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
                  name="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={handle}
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

            {/* Confirm Password */}
            <div style={{ marginBottom: "24px" }}>
              <p style={{
                fontSize: "10px",
                color: "rgba(255,255,255,0.3)",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                fontWeight: 600,
                margin: "0 0 8px"
              }}>
                Confirm Password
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
                <span style={{ fontSize: "16px", opacity: 0.4 }}>🔑</span>
                <input
                  name="confirm"
                  type="password"
                  placeholder="Repeat password"
                  value={form.confirm}
                  onChange={handle}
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
                marginBottom: "16px"
              }}
            >
              {loading ? "Creating account..." : "Sign Up →"}
            </button>

          </form>

          {/* Login link */}
          <p style={{
            textAlign: "center",
            fontSize: "13px",
            color: "rgba(255,255,255,0.3)",
            margin: 0
          }}>
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              style={{
                color: "#ff6b00",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Log in
            </span>
          </p>

        </div>
      </div>
    </div>
  )
}

export default SignupPage