import { useEffect, useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { uploadImage } from "../utils/uploadImage"

export default function StaffManagement() {
  const [staffList, setStaffList] = useState([])
  const [users, setUsers] = useState([])
  const [loadingStaff, setLoadingStaff] = useState(true)
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [error, setError] = useState("")
  const [fetchError, setFetchError] = useState("")
  const [success, setSuccess] = useState("")
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({
    staffId: "", name: "", username: "",
    password: "", role: "waiter", profilePicture: ""
  })
  const fileRef = useRef(null)
  const navigate = useNavigate()
  const [token, setToken] = useState(null)

  useEffect(() => {
    const stored = localStorage.getItem("adminToken")
    console.log("StaffManagement: adminToken from localStorage =", stored ? `${stored.slice(0, 20)}...` : "null")
    if (!stored) {
      console.log("No token, redirecting to login")
      navigate("/admin-login")
      return
    }
    setToken(stored)
  }, [navigate])

  useEffect(() => {
    if (!token) return
    console.log("Fetching staff and users with token:", token.slice(0, 20) + "...")
    fetchStaff()
    fetchUsers()
  }, [token])

  const fetchStaff = async () => {
    try {
      const authHeader = `Bearer ${token}`
      console.log("fetchStaff: sending Authorization header:", authHeader.slice(0, 30) + "...")
      const res = await fetch("http://localhost:5000/api/staff", {
        headers: { Authorization: authHeader }
      })
      console.log("fetchStaff response status:", res.status)
      if (res.status === 401) { navigate("/admin-login"); return }
      if (!res.ok) {
        const text = await res.text().catch(() => null)
        console.error("Staff fetch failed", res.status, text)
        setFetchError(`Unable to load staff data (${res.status})`)
        setStaffList([])
        return
      }
      const data = await res.json()
      setStaffList(data)
    } catch (err) {
      console.error(err)
      setFetchError("Unable to load staff data")
      setStaffList([])
    } finally {
      setLoadingStaff(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const authHeader = `Bearer ${token}`
      console.log("fetchUsers: sending Authorization header:", authHeader.slice(0, 30) + "...")
      const res = await fetch("http://localhost:5000/api/users", {
        headers: { Authorization: authHeader }
      })
      console.log("fetchUsers response status:", res.status)
      if (res.status === 401) { navigate("/admin-login"); return }
      if (!res.ok) {
        const text = await res.text().catch(() => null)
        console.error("Users fetch failed", res.status, text)
        setFetchError(`Unable to load user list (${res.status})`)
        setUsers([])
        return
      }
      const data = await res.json()
      setUsers(data)
    } catch (err) {
      console.error(err)
      setFetchError("Unable to load user list")
      setUsers([])
    } finally {
      setLoadingUsers(false)
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImage(file)
      setForm(prev => ({ ...prev, profilePicture: url }))
    } catch {
      setError("Image upload failed")
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async () => {
    setError("")
    setSuccess("")
    if (!editTarget && !form.profilePicture)
      return setError("Profile picture is required")
    if (!form.staffId || !form.name || !form.username || (!editTarget && !form.password))
      return setError("All fields required")
    try {
      const url = editTarget
        ? `http://localhost:5000/api/staff/${editTarget._id}`
        : "http://localhost:5000/api/staff/create"
      const method = editTarget ? "PUT" : "POST"
      const body = editTarget
        ? {
            name: form.name, role: form.role, active: true,
            ...(form.password && { password: form.password }),
            ...(form.profilePicture && { profilePicture: form.profilePicture })
          }
        : {
            staffId: form.staffId, name: form.name,
            username: form.username, password: form.password,
            role: form.role, profilePicture: form.profilePicture
          }
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error || "Something went wrong")
      setSuccess(editTarget ? "Staff updated successfully" : "Staff created successfully")
      setShowForm(false)
      setEditTarget(null)
      resetForm()
      fetchStaff()
    } catch {
      setError("Could not connect to server")
    }
  }

  const handleDeactivate = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/staff/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchStaff()
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (staff) => {
    setEditTarget(staff)
    setForm({
      staffId: staff.staffId, name: staff.name,
      username: staff.username, password: "",
      role: staff.role, profilePicture: staff.profilePicture || ""
    })
    setShowForm(true)
    setError("")
    setSuccess("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const resetForm = () => {
    setForm({ staffId: "", name: "", username: "", password: "", role: "waiter", profilePicture: "" })
  }

  const roleColor = (role) => {
    switch (role) {
      case "manager": return { color: "#a78bfa", bg: "rgba(167,139,250,0.1)" }
      case "cashier": return { color: "#34d399", bg: "rgba(52,211,153,0.1)" }
      default:        return { color: "#60a5fa", bg: "rgba(96,165,250,0.1)" }
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.06)",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    borderRight: "1px solid rgba(255,255,255,0.08)",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    borderLeft: "1px solid rgba(255,255,255,0.08)",
    color: "white",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "system-ui, sans-serif"
  }

  const labelStyle = {
    fontSize: "10px",
    color: "rgba(255,255,255,0.3)",
    textTransform: "uppercase",
    letterSpacing: "1.5px",
    fontWeight: 600,
    display: "block",
    marginBottom: "8px"
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      fontFamily: "system-ui, sans-serif",
      color: "white",
      paddingBottom: "60px"
    }}>

      {/* Header */}
      <div style={{
        padding: "24px 16px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "12px"
      }}>
        <div style={{ minWidth: 0 }}>
          <button
            onClick={() => navigate("/admin")}
            style={{
              background: "none",
              borderTop: "none", borderRight: "none",
              borderBottom: "none", borderLeft: "none",
              color: "rgba(255,255,255,0.3)",
              fontSize: "12px", cursor: "pointer",
              padding: 0, marginBottom: "8px", display: "block"
            }}
          >
            ← Back to Dashboard
          </button>
          <h1 style={{
            fontSize: "clamp(18px, 4vw, 24px)",
            fontWeight: 800, margin: 0
          }}>
            Users <span style={{ color: "#ff6b00" }}>Management</span>
          </h1>
          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", margin: "4px 0 0" }}>
            {users.filter(u => u.role === "customer").length} customers · {users.filter(u => u.role === "guest").length} guests · {staffList.filter(s => s.active).length} active staff
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true); setEditTarget(null)
            resetForm(); setError(""); setSuccess("")
          }}
          style={{
            padding: "10px 16px",
            borderRadius: "12px",
            background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
            color: "white", fontWeight: 700,
            fontSize: "13px", flexShrink: 0,
            borderTop: "none", borderRight: "none",
            borderBottom: "none", borderLeft: "none",
            cursor: "pointer",
            boxShadow: "0 4px 16px rgba(255,107,0,0.3)",
            whiteSpace: "nowrap"
          }}
        >
          + Add Staff
        </button>
      </div>

      <div style={{ padding: "16px" }}>
        {fetchError && (
          <div style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: "14px",
            padding: "14px 16px",
            marginBottom: "20px"
          }}>
            <p style={{ margin: 0, color: "#f87171", fontWeight: 700, fontSize: "13px" }}>
              {fetchError}
            </p>
            <p style={{ margin: "6px 0 0", color: "rgba(255,255,255,0.55)", fontSize: "12px" }}>
              Ensure you are signed in as admin and that the backend server is running.
            </p>
          </div>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "12px",
          marginBottom: "20px"
        }}>
          <div style={{
            background: "#161616",
            borderRadius: "18px",
            padding: "18px",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", margin: 0, textTransform: "uppercase", letterSpacing: "1.4px" }}>Customers</p>
            <p style={{ fontSize: "28px", fontWeight: 800, margin: "10px 0 0" }}>
              {users.filter(u => u.role === "customer").length}
            </p>
          </div>
          <div style={{
            background: "#161616",
            borderRadius: "18px",
            padding: "18px",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", margin: 0, textTransform: "uppercase", letterSpacing: "1.4px" }}>Guests</p>
            <p style={{ fontSize: "28px", fontWeight: 800, margin: "10px 0 0" }}>
              {users.filter(u => u.role === "guest").length}
            </p>
          </div>
          <div style={{
            background: "#161616",
            borderRadius: "18px",
            padding: "18px",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", margin: 0, textTransform: "uppercase", letterSpacing: "1.4px" }}>Staff</p>
            <p style={{ fontSize: "28px", fontWeight: 800, margin: "10px 0 0" }}>
              {staffList.filter(s => s.active).length}
            </p>
          </div>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          marginBottom: "20px"
        }}>
          <div style={{
            background: "#161616",
            borderRadius: "20px",
            padding: "18px",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <h2 style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "white" }}>Customer categories</h2>
            <p style={{ margin: "8px 0 12px", fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>
              Regular customers and guest users are tracked here.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { label: "Regular Customers", role: "customer", color: "#38bdf8" },
                { label: "Guest Sessions", role: "guest", color: "#fbbf24" }
              ].map(group => {
                const groupUsers = users.filter(u => u.role === group.role)
                return (
                  <div key={group.role} style={{
                    padding: "12px",
                    background: "rgba(255,255,255,0.04)",
                    borderRadius: "14px"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <p style={{ margin: 0, color: "white", fontWeight: 600 }}>{group.label}</p>
                      <span style={{ color: group.color, fontWeight: 700 }}>{groupUsers.length}</span>
                    </div>
                    {groupUsers.length > 0 && (
                      <p style={{ margin: "6px 0 0", fontSize: "12px", color: "rgba(255,255,255,0.45)" }}>
                        {groupUsers.slice(0, 3).map(u => u.name).join(", ")} {groupUsers.length > 3 ? ` + ${groupUsers.length - 3} more` : ""}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div style={{
            background: "#161616",
            borderRadius: "20px",
            padding: "18px",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <h2 style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "white" }}>Staff list</h2>
            <p style={{ margin: "8px 0 12px", fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>
              Manage active staff members and team roles below.
            </p>
            <p style={{ margin: 0, fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>
              Use the panel below to add, edit, or deactivate employees.
            </p>
          </div>
        </div>

        {/* Success */}
        {success && (
          <div style={{
            background: "rgba(34,197,94,0.08)",
            borderTop: "1px solid rgba(34,197,94,0.2)",
            borderRight: "1px solid rgba(34,197,94,0.2)",
            borderBottom: "1px solid rgba(34,197,94,0.2)",
            borderLeft: "1px solid rgba(34,197,94,0.2)",
            borderRadius: "12px", padding: "12px 16px", marginBottom: "16px"
          }}>
            <p style={{ color: "#22c55e", fontSize: "13px", margin: 0 }}>✓ {success}</p>
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div style={{
            background: "#161616", borderRadius: "20px",
            padding: "20px", marginBottom: "20px",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            borderRight: "1px solid rgba(255,255,255,0.08)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            borderLeft: "1px solid rgba(255,255,255,0.08)"
          }}>
            <h2 style={{ fontSize: "16px", fontWeight: 700, margin: "0 0 20px" }}>
              {editTarget ? "Edit Staff Member" : "New Staff Member"}
            </h2>

            {error && (
              <div style={{
                background: "rgba(239,68,68,0.08)",
                borderTop: "1px solid rgba(239,68,68,0.2)",
                borderRight: "1px solid rgba(239,68,68,0.2)",
                borderBottom: "1px solid rgba(239,68,68,0.2)",
                borderLeft: "1px solid rgba(239,68,68,0.2)",
                borderRadius: "10px", padding: "10px 14px", marginBottom: "16px"
              }}>
                <p style={{ color: "#ef4444", fontSize: "13px", margin: 0 }}>{error}</p>
              </div>
            )}

            {/* Profile picture */}
            <div style={{
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "16px"
            }}>
              <div
                onClick={() => fileRef.current?.click()}
                style={{
                  width: "80px", height: "80px",
                  minWidth: "80px",
                  borderRadius: "20px",
                  background: form.profilePicture ? "transparent" : "rgba(255,255,255,0.06)",
                  borderTop: "2px dashed rgba(255,107,0,0.4)",
                  borderRight: "2px dashed rgba(255,107,0,0.4)",
                  borderBottom: "2px dashed rgba(255,107,0,0.4)",
                  borderLeft: "2px dashed rgba(255,107,0,0.4)",
                  display: "flex", alignItems: "center",
                  justifyContent: "center", cursor: "pointer",
                  overflow: "hidden"
                }}
              >
                {form.profilePicture ? (
                  <img
                    src={form.profilePicture}
                    alt="preview"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <span style={{ fontSize: "28px" }}>
                    {uploading ? "⏳" : "📷"}
                  </span>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: "none" }}
              />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: "13px", fontWeight: 600, color: "white", margin: "0 0 4px" }}>
                  Profile Picture {!editTarget && <span style={{ color: "#ef4444" }}>*</span>}
                </p>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", margin: "0 0 8px" }}>
                  {uploading ? "Uploading..." : "Tap to upload photo"}
                </p>
                {form.profilePicture && (
                  <button
                    onClick={() => setForm(prev => ({ ...prev, profilePicture: "" }))}
                    style={{
                      fontSize: "12px", color: "#ef4444",
                      background: "none",
                      borderTop: "none", borderRight: "none",
                      borderBottom: "none", borderLeft: "none",
                      cursor: "pointer", padding: 0
                    }}
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            {/* Fields — single column on mobile */}
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

              <div>
                <label style={labelStyle}>Staff ID</label>
                <input
                  value={form.staffId}
                  onChange={e => setForm({ ...form, staffId: e.target.value })}
                  placeholder="e.g. S001"
                  disabled={!!editTarget}
                  style={{
                    ...inputStyle,
                    background: editTarget ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.06)",
                    color: editTarget ? "rgba(255,255,255,0.3)" : "white"
                  }}
                />
              </div>

              <div>
                <label style={labelStyle}>Full Name</label>
                <input
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Jean Pierre"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Username</label>
                <input
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  placeholder="jeanpierre"
                  disabled={!!editTarget}
                  style={{
                    ...inputStyle,
                    background: editTarget ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.06)",
                    color: editTarget ? "rgba(255,255,255,0.3)" : "white"
                  }}
                />
              </div>

              <div>
                <label style={labelStyle}>
                  {editTarget ? "New Password (optional)" : "Password"}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder={editTarget ? "Leave blank to keep" : "Min. 6 characters"}
                  style={inputStyle}
                />
              </div>

              {/* Role */}
              <div>
                <label style={labelStyle}>Role</label>
                <div style={{ display: "flex", gap: "8px" }}>
                  {["waiter", "cashier", "manager"].map(r => {
                    const rc = roleColor(r)
                    const selected = form.role === r
                    return (
                      <button
                        key={r}
                        onClick={() => setForm({ ...form, role: r })}
                        style={{
                          flex: 1,
                          padding: "10px 6px",
                          borderRadius: "12px",
                          background: selected ? rc.bg : "rgba(255,255,255,0.04)",
                          color: selected ? rc.color : "rgba(255,255,255,0.3)",
                          fontWeight: 600,
                          fontSize: "12px",
                          borderTop: selected ? `1px solid ${rc.color}40` : "1px solid rgba(255,255,255,0.06)",
                          borderRight: selected ? `1px solid ${rc.color}40` : "1px solid rgba(255,255,255,0.06)",
                          borderBottom: selected ? `1px solid ${rc.color}40` : "1px solid rgba(255,255,255,0.06)",
                          borderLeft: selected ? `1px solid ${rc.color}40` : "1px solid rgba(255,255,255,0.06)",
                          cursor: "pointer",
                          textTransform: "capitalize"
                        }}
                      >
                        {r}
                      </button>
                    )
                  })}
                </div>
              </div>

            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button
                onClick={handleSubmit}
                disabled={uploading}
                style={{
                  flex: 1, padding: "14px", borderRadius: "12px",
                  background: uploading
                    ? "rgba(255,107,0,0.4)"
                    : "linear-gradient(135deg, #ff6b00, #ff9a3c)",
                  color: "white", fontWeight: 700, fontSize: "14px",
                  borderTop: "none", borderRight: "none",
                  borderBottom: "none", borderLeft: "none",
                  cursor: uploading ? "not-allowed" : "pointer",
                  boxShadow: uploading ? "none" : "0 4px 16px rgba(255,107,0,0.25)"
                }}
              >
                {uploading ? "Uploading..." : editTarget ? "Save Changes" : "Create Staff Member"}
              </button>
              <button
                onClick={() => {
                  setShowForm(false); setEditTarget(null)
                  resetForm(); setError("")
                }}
                style={{
                  padding: "14px 20px", borderRadius: "12px",
                  background: "rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.5)", fontWeight: 600, fontSize: "14px",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  borderRight: "1px solid rgba(255,255,255,0.08)",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  borderLeft: "1px solid rgba(255,255,255,0.08)",
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Staff List */}
        {loadingStaff ? (
          <div style={{
            textAlign: "center", padding: "48px",
            color: "rgba(255,255,255,0.2)", fontSize: "14px"
          }}>
            Loading staff...
          </div>
        ) : staffList.length === 0 ? (
          <div style={{
            background: "#161616", borderRadius: "20px",
            padding: "48px 24px", textAlign: "center",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            borderRight: "1px solid rgba(255,255,255,0.06)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            borderLeft: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{ fontSize: "40px", margin: "0 0 12px" }}>👥</p>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", margin: 0 }}>
              No staff members yet
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {staffList.map(staff => {
              const rc = roleColor(staff.role)
              return (
                <div
                  key={staff._id}
                  style={{
                    background: "#161616", borderRadius: "16px",
                    padding: "14px 16px",
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    borderRight: "1px solid rgba(255,255,255,0.06)",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    borderLeft: "1px solid rgba(255,255,255,0.06)",
                    opacity: staff.active ? 1 : 0.4
                  }}
                >
                  {/* Top row — avatar + name + role badge */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "12px"
                  }}>
                    {/* Avatar */}
                    <div style={{
                      width: "48px", height: "48px",
                      minWidth: "48px",
                      borderRadius: "14px",
                      overflow: "hidden",
                      background: rc.bg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0
                    }}>
                      {staff.profilePicture ? (
                        <img
                          src={staff.profilePicture}
                          alt={staff.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <span style={{ fontSize: "20px", fontWeight: 800, color: rc.color }}>
                          {staff.name[0].toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Name + meta */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <p style={{
                          fontSize: "14px", fontWeight: 700,
                          color: "white", margin: 0,
                          whiteSpace: "nowrap", overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}>
                          {staff.name}
                        </p>
                        <span style={{
                          fontSize: "10px", fontWeight: 600,
                          padding: "2px 8px", borderRadius: "999px",
                          background: rc.bg, color: rc.color,
                          textTransform: "capitalize", flexShrink: 0
                        }}>
                          {staff.role}
                        </span>
                        {!staff.active && (
                          <span style={{
                            fontSize: "10px", color: "#ef4444",
                            background: "rgba(239,68,68,0.1)",
                            padding: "2px 8px", borderRadius: "999px",
                            flexShrink: 0
                          }}>
                            Inactive
                          </span>
                        )}
                      </div>
                      <p style={{
                        fontSize: "11px",
                        color: "rgba(255,255,255,0.3)",
                        margin: "4px 0 0"
                      }}>
                        @{staff.username} · ID: {staff.staffId}
                      </p>
                    </div>
                  </div>

                  {/* Bottom row — action buttons full width */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => handleEdit(staff)}
                      style={{
                        flex: 1, padding: "9px",
                        borderRadius: "10px",
                        background: "rgba(255,255,255,0.06)",
                        borderTop: "1px solid rgba(255,255,255,0.08)",
                        borderRight: "1px solid rgba(255,255,255,0.08)",
                        borderBottom: "1px solid rgba(255,255,255,0.08)",
                        borderLeft: "1px solid rgba(255,255,255,0.08)",
                        color: "rgba(255,255,255,0.6)",
                        fontSize: "12px", fontWeight: 600,
                        cursor: "pointer",
                        display: "flex", alignItems: "center",
                        justifyContent: "center", gap: "6px"
                      }}
                    >
                      ✏️ Edit
                    </button>

                    {staff.active && (
                      <button
                        onClick={() => handleDeactivate(staff._id)}
                        style={{
                          flex: 1, padding: "9px",
                          borderRadius: "10px",
                          background: "rgba(239,68,68,0.08)",
                          borderTop: "1px solid rgba(239,68,68,0.15)",
                          borderRight: "1px solid rgba(239,68,68,0.15)",
                          borderBottom: "1px solid rgba(239,68,68,0.15)",
                          borderLeft: "1px solid rgba(239,68,68,0.15)",
                          color: "#ef4444",
                          fontSize: "12px", fontWeight: 600,
                          cursor: "pointer",
                          display: "flex", alignItems: "center",
                          justifyContent: "center", gap: "6px"
                        }}
                      >
                        🚫 Deactivate
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}