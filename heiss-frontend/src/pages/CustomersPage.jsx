import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import CustomerDetail from "../components/CustomerDetail"

export default function CustomersPage() {
  const [users, setUsers]       = useState([])
  const [staff, setStaff]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [tab, setTab]           = useState("customers") // "customers" | "guests" | "staff"
  const [selected, setSelected] = useState(null)
  const [search, setSearch]     = useState("")
  const navigate                = useNavigate()
  const token                   = localStorage.getItem("adminToken")

  useEffect(() => {
    if (!token) { navigate("/admin-login"); return }
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [usersRes, staffRes] = await Promise.all([
        fetch("http://localhost:5000/api/users", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("http://localhost:5000/api/staff", { headers: { Authorization: `Bearer ${token}` } })
      ])
      if (usersRes.status === 401 || staffRes.status === 401) {
        navigate("/admin-login"); return
      }
      const [usersData, staffData] = await Promise.all([
        usersRes.json(),
        staffRes.json()
      ])
      setUsers(usersData)
      setStaff(staffData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const customers = users.filter(u => u.role === "customer")
  const guests    = users.filter(u => u.role === "guest")

  const filteredUsers = (tab === "customers" ? customers : guests).filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.toLowerCase().includes(search.toLowerCase())
  )

  const filteredStaff = staff.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.username?.toLowerCase().includes(search.toLowerCase()) ||
    s.staffId?.toLowerCase().includes(search.toLowerCase())
  )

  const guestDaysLeft = (expiresAt) => {
    if (!expiresAt) return null
    const diff = new Date(expiresAt) - new Date()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  const guestExpiryColor = (days) => {
    if (days === null) return "#6b7280"
    if (days <= 0)     return "#ef4444"
    if (days === 1)    return "#f59e0b"
    return "#22c55e"
  }

  const staffRoleColor = (role) => {
    switch (role) {
      case "manager": return { color: "#a78bfa", bg: "rgba(167,139,250,0.1)" }
      case "cashier": return { color: "#34d399", bg: "rgba(52,211,153,0.1)" }
      default:        return { color: "#60a5fa", bg: "rgba(96,165,250,0.1)" }
    }
  }

  const TABS = [
    { key: "customers", label: "👤 Customers",      count: customers.length },
    { key: "guests",    label: "⏳ Guest Sessions", count: guests.length },
    { key: "staff",     label: "🪪 Staff",          count: staff.length },
  ]

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      color: "white",
      fontFamily: "system-ui, sans-serif",
      display: "flex",
      flexDirection: "column"
    }}>

      {/* Header */}
      <div style={{
        padding: "32px 24px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            onClick={() => navigate("/admin")}
            style={{
              width: "34px", height: "34px", borderRadius: "10px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.5)",
              fontSize: "16px", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
          >
            ←
          </button>
          <div>
            <h1 style={{ fontSize: "18px", fontWeight: 800, margin: 0 }}>Users</h1>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "2px" }}>
              HEISS Restaurant
            </p>
          </div>
        </div>

        {/* Stats pills */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <div style={{ padding: "6px 12px", borderRadius: "10px", background: "rgba(255,107,0,0.1)", border: "1px solid rgba(255,107,0,0.2)" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "#ff6b00" }}>{customers.length} customers</span>
          </div>
          <div style={{ padding: "6px 12px", borderRadius: "10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.4)" }}>{guests.length} guests</span>
          </div>
          <div style={{ padding: "6px 12px", borderRadius: "10px", background: "rgba(96,165,250,0.08)", border: "1px solid rgba(96,165,250,0.15)" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "#60a5fa" }}>{staff.length} staff</span>
          </div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div style={{ padding: "16px 24px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", flexShrink: 0 }}>

        {/* Tab row */}
        <div style={{ display: "flex", gap: "2px", marginBottom: "14px", overflowX: "auto" }}>
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setSearch("") }}
              style={{
                padding: "8px 14px", borderRadius: "10px",
                fontSize: "12px", fontWeight: 700,
                cursor: "pointer", border: "none", whiteSpace: "nowrap",
                background: tab === t.key ? "rgba(255,107,0,0.12)" : "transparent",
                color: tab === t.key ? "#ff6b00" : "rgba(255,255,255,0.3)",
                borderBottom: tab === t.key ? "2px solid #ff6b00" : "2px solid transparent",
                display: "flex", alignItems: "center", gap: "6px"
              }}
            >
              {t.label}
              <span style={{
                fontSize: "10px", padding: "1px 6px", borderRadius: "999px",
                background: tab === t.key ? "rgba(255,107,0,0.2)" : "rgba(255,255,255,0.06)",
                color: tab === t.key ? "#ff6b00" : "rgba(255,255,255,0.3)"
              }}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: "10px",
          background: "#161616", border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "12px", padding: "10px 14px", marginBottom: "14px"
        }}>
          <span style={{ fontSize: "13px", opacity: 0.3 }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={
              tab === "customers" ? "Search by name or email..." :
              tab === "guests"    ? "Search by name or phone..." :
                                    "Search by name, username or ID..."
            }
            style={{
              background: "transparent", border: "none", outline: "none",
              color: "white", fontSize: "13px", flex: 1,
              fontFamily: "system-ui, sans-serif"
            }}
          />
          {search && (
            <button onClick={() => setSearch("")}
              style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", fontSize: "14px", cursor: "pointer", padding: 0 }}>
              ✕
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 40px" }}>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "rgba(255,255,255,0.2)", fontSize: "14px" }}>
            Loading...
          </div>

        ) : tab === "staff" ? (
          /* Staff List */
          filteredStaff.length === 0 ? (
            <div style={{ background: "#161616", borderRadius: "20px", padding: "48px 24px", textAlign: "center", border: "1px solid rgba(255,255,255,0.06)" }}>
              <p style={{ fontSize: "36px", margin: "0 0 12px" }}>🪪</p>
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", margin: 0 }}>
                {search ? "No staff found" : "No staff members yet"}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {filteredStaff.map(member => {
                const rc = staffRoleColor(member.role)
                return (
                  <div key={member._id} style={{
                    background: "#161616",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "16px", padding: "14px 16px",
                    display: "flex", alignItems: "center", gap: "14px",
                    opacity: member.active ? 1 : 0.45
                  }}>
                    {/* Avatar */}
                    <div style={{
                      width: "44px", height: "44px", borderRadius: "14px",
                      background: rc.bg, display: "flex", alignItems: "center",
                      justifyContent: "center", flexShrink: 0, overflow: "hidden"
                    }}>
                      {member.profilePicture ? (
                        <img src={member.profilePicture} alt={member.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <span style={{ fontSize: "18px", fontWeight: 800, color: rc.color }}>
                          {member.name?.[0]?.toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px", flexWrap: "wrap" }}>
                        <p style={{ fontSize: "14px", fontWeight: 700, color: "white", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {member.name}
                        </p>
                        <span style={{
                          fontSize: "9px", fontWeight: 700, padding: "2px 8px",
                          borderRadius: "999px", background: rc.bg, color: rc.color,
                          textTransform: "capitalize", flexShrink: 0
                        }}>
                          {member.role}
                        </span>
                        {!member.active && (
                          <span style={{
                            fontSize: "9px", fontWeight: 700, padding: "2px 8px",
                            borderRadius: "999px", background: "rgba(239,68,68,0.1)",
                            color: "#ef4444", flexShrink: 0
                          }}>
                            Inactive
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", margin: 0 }}>
                        @{member.username} · ID: {member.staffId}
                      </p>
                    </div>

                    {/* Joined */}
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", margin: "0 0 3px" }}>Joined</p>
                      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", margin: 0 }}>
                        {new Date(member.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )

        ) : (
          /* Customers / Guests List */
          filteredUsers.length === 0 ? (
            <div style={{ background: "#161616", borderRadius: "20px", padding: "48px 24px", textAlign: "center", border: "1px solid rgba(255,255,255,0.06)" }}>
              <p style={{ fontSize: "36px", margin: "0 0 12px" }}>{tab === "guests" ? "⏳" : "👤"}</p>
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", margin: 0 }}>
                {search ? "No results found" : tab === "guests" ? "No guest sessions" : "No customers yet"}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {filteredUsers.map(user => {
                const initial  = user.name?.[0]?.toUpperCase() || "?"
                const days     = guestDaysLeft(user.expiresAt)
                const dayColor = guestExpiryColor(days)
                const joinedAt = new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

                return (
                  <div
                    key={user._id}
                    onClick={() => setSelected(user)}
                    style={{
                      background: "#161616", border: "1px solid rgba(255,255,255,0.06)",
                      borderRadius: "16px", padding: "14px 16px",
                      display: "flex", alignItems: "center", gap: "14px",
                      cursor: "pointer", transition: "border-color 0.15s"
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(255,107,0,0.3)"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
                  >
                    {/* Avatar */}
                    <div style={{
                      width: "44px", height: "44px", borderRadius: "14px",
                      background: tab === "guests" ? "rgba(255,107,0,0.12)" : "rgba(96,165,250,0.12)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0, overflow: "hidden"
                    }}>
                      {user.profilePicture ? (
                        <img src={user.profilePicture} alt={user.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <span style={{ fontSize: "18px", fontWeight: 800, color: tab === "guests" ? "#ff6b00" : "#60a5fa" }}>
                          {initial}
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                        <p style={{ fontSize: "14px", fontWeight: 700, color: "white", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {user.name}
                        </p>
                        {tab === "guests" && days !== null && (
                          <span style={{
                            fontSize: "9px", fontWeight: 700, padding: "2px 7px",
                            borderRadius: "999px", background: `${dayColor}18`,
                            color: dayColor, flexShrink: 0
                          }}>
                            {days === 0 ? "Expiring" : `${days}d left`}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {tab === "customers" ? (user.email || "No email") : `📱 ${user.phone || "No phone"}`}
                      </p>
                    </div>

                    {/* Joined */}
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", margin: "0 0 3px" }}>Joined</p>
                      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", margin: 0 }}>{joinedAt}</p>
                    </div>

                    <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "14px", flexShrink: 0 }}>›</span>
                  </div>
                )
              })}
            </div>
          )
        )}
      </div>

      {/* Customer / Guest Detail Panel */}
      {selected && (
        <CustomerDetail
          user={selected}
          token={token}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}