import { useEffect, useState } from "react"

const statusConfig = (status) => {
  switch (status) {
    case "pending":   return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  label: "Pending" }
    case "preparing": return { color: "#3b82f6", bg: "rgba(59,130,246,0.1)",  label: "Preparing" }
    case "ready":     return { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   label: "Ready" }
    case "served":    return { color: "#6b7280", bg: "rgba(107,114,128,0.1)", label: "Served" }
    case "cancelled": return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   label: "Cancelled" }
    default:          return { color: "#6b7280", bg: "rgba(107,114,128,0.1)", label: status }
  }
}

export default function CustomerDetail({ user, token, onClose }) {
  const [orders, setOrders]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [expanded, setExpanded]   = useState(null) // order._id that is expanded

  useEffect(() => {
    fetchOrders()
  }, [user._id])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const res = await fetch(`http://localhost:5000/api/users/${user._id}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) setOrders(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const isGuest      = user.role === "guest"
  const initial      = user.name?.[0]?.toUpperCase() || "?"
  const totalSpent   = orders.reduce((s, o) => s + (o.totalPrice || 0), 0)
  const totalOrders  = orders.length
  const joinedAt     = new Date(user.createdAt).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric"
  })

  const guestDaysLeft = () => {
    if (!user.expiresAt) return null
    const diff = new Date(user.expiresAt) - new Date()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  const days = guestDaysLeft()

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.7)",
          zIndex: 300,
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)"
        }}
      />

      {/* ── Slide-in panel ── */}
      <div style={{
        position: "fixed",
        top: 0, right: 0, bottom: 0,
        width: "min(480px, 100vw)",
        background: "#0f0f0f",
        zIndex: 301,
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        boxShadow: "-8px 0 40px rgba(0,0,0,0.6)"
      }}>

        {/* ── Panel Header ── */}
        <div style={{
          padding: "24px 20px 20px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 600, margin: 0 }}>
              {isGuest ? "Guest Session" : "Customer Profile"}
            </p>
            <button
              onClick={onClose}
              style={{
                width: "30px", height: "30px", borderRadius: "8px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.5)",
                fontSize: "14px", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
            >
              ✕
            </button>
          </div>

          {/* Avatar + name row */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              width: "64px", height: "64px", borderRadius: "20px",
              background: isGuest ? "rgba(255,107,0,0.12)" : "rgba(96,165,250,0.12)",
              display: "flex", alignItems: "center", justifyContent: "center",
              overflow: "hidden", flexShrink: 0,
              border: isGuest
                ? "2px solid rgba(255,107,0,0.25)"
                : "2px solid rgba(96,165,250,0.2)"
            }}>
              {user.profilePicture ? (
                <img src={user.profilePicture} alt={user.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <span style={{ fontSize: "26px", fontWeight: 800, color: isGuest ? "#ff6b00" : "#60a5fa" }}>
                  {initial}
                </span>
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <h2 style={{ fontSize: "18px", fontWeight: 800, color: "white", margin: 0 }}>
                  {user.name}
                </h2>
                <span style={{
                  fontSize: "9px", fontWeight: 700,
                  padding: "3px 8px", borderRadius: "999px",
                  background: isGuest ? "rgba(255,107,0,0.15)" : "rgba(96,165,250,0.12)",
                  color: isGuest ? "#ff6b00" : "#60a5fa",
                  textTransform: "uppercase", letterSpacing: "0.5px"
                }}>
                  {isGuest ? "Guest" : "Customer"}
                </span>
              </div>
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", margin: "4px 0 0" }}>
                Joined {joinedAt}
              </p>
            </div>
          </div>
        </div>

        {/* ── Info Cards ── */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>

          {/* Contact info */}
          <div style={{
            background: "#161616", borderRadius: "16px",
            padding: "14px 16px", marginBottom: "10px",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{ fontSize: "9px", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 600, margin: "0 0 12px" }}>
              Contact
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {user.email && (
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "14px", opacity: 0.4 }}>✉️</span>
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>{user.email}</span>
                </div>
              )}
              {user.phone && (
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "14px", opacity: 0.4 }}>📱</span>
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>{user.phone}</span>
                </div>
              )}
              {!user.email && !user.phone && (
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.2)", margin: 0 }}>No contact info</p>
              )}
            </div>
          </div>

          {/* Guest expiry */}
          {isGuest && (
            <div style={{
              background: days === 0 ? "rgba(239,68,68,0.08)" : "rgba(255,107,0,0.06)",
              border: `1px solid ${days === 0 ? "rgba(239,68,68,0.2)" : "rgba(255,107,0,0.15)"}`,
              borderRadius: "14px", padding: "12px 16px", marginBottom: "10px",
              display: "flex", alignItems: "center", justifyContent: "space-between"
            }}>
              <div>
                <p style={{ fontSize: "11px", fontWeight: 700, color: days === 0 ? "#ef4444" : "#ff6b00", margin: "0 0 2px" }}>
                  ⏳ Guest Session
                </p>
                <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", margin: 0 }}>
                  {days === null ? "No expiry set" :
                   days === 0   ? "Expiring today" :
                   `Expires in ${days} day${days !== 1 ? "s" : ""}`}
                </p>
              </div>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", margin: 0 }}>
                {user.expiresAt ? new Date(user.expiresAt).toLocaleDateString("en-GB", {
                  day: "numeric", month: "short"
                }) : "—"}
              </p>
            </div>
          )}

          {/* Stats row */}
          <div style={{ display: "flex", gap: "8px" }}>
            <div style={{
              flex: 1, background: "#161616",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "14px", padding: "12px 14px", textAlign: "center"
            }}>
              <p style={{ fontSize: "20px", fontWeight: 800, color: "#ff6b00", margin: 0 }}>
                {totalOrders}
              </p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", margin: "3px 0 0" }}>
                Orders
              </p>
            </div>
            <div style={{
              flex: 1, background: "#161616",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "14px", padding: "12px 14px", textAlign: "center"
            }}>
              <p style={{ fontSize: "20px", fontWeight: 800, color: "#22c55e", margin: 0 }}>
                {totalSpent.toLocaleString()}
              </p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", margin: "3px 0 0" }}>
                BIF Spent
              </p>
            </div>
            {!isGuest && (
              <div style={{
                flex: 1, background: "#161616",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "14px", padding: "12px 14px", textAlign: "center"
              }}>
                <p style={{ fontSize: "20px", fontWeight: 800, color: "#a78bfa", margin: 0 }}>
                  {user.loyaltyPoints || 0}
                </p>
                <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", margin: "3px 0 0" }}>
                  Points
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Order History ── */}
        <div style={{ flex: 1, padding: "16px 20px 40px", overflowY: "auto" }}>
          <p style={{
            fontSize: "9px", color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase", letterSpacing: "1.5px",
            fontWeight: 600, margin: "0 0 12px"
          }}>
            Order History
          </p>

          {loading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.2)", fontSize: "13px" }}>
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div style={{
              background: "#161616", borderRadius: "16px",
              padding: "32px 20px", textAlign: "center",
              border: "1px solid rgba(255,255,255,0.06)"
            }}>
              <p style={{ fontSize: "28px", margin: "0 0 8px" }}>🛍️</p>
              <p style={{ color: "rgba(255,255,255,0.25)", fontSize: "13px", margin: 0 }}>
                No orders yet
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {orders.map(order => {
                const s           = statusConfig(order.status)
                const isOpen      = expanded === order._id
                const itemCount   = order.cart?.reduce((sum, i) => sum + i.quantity, 0) || 0
                const hasExtras   = order.cart?.some(i => i.removedIngredients?.length > 0 || i.note)
                const orderedAt   = new Date(order.createdAt).toLocaleString("en-GB", {
                  day: "numeric", month: "short",
                  hour: "2-digit", minute: "2-digit"
                })

                return (
                  <div
                    key={order._id}
                    style={{
                      background: "#161616",
                      border: `1px solid ${isOpen ? "rgba(255,107,0,0.25)" : "rgba(255,255,255,0.06)"}`,
                      borderRadius: "16px",
                      overflow: "hidden",
                      transition: "border-color 0.2s"
                    }}
                  >
                    {/* ── Order Row (always visible) ── */}
                    <div
                      onClick={() => setExpanded(isOpen ? null : order._id)}
                      style={{
                        padding: "14px 16px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px"
                      }}
                    >
                      {/* Status dot */}
                      <div style={{
                        width: "8px", height: "8px", borderRadius: "50%",
                        background: s.color, flexShrink: 0,
                        boxShadow: `0 0 6px ${s.color}`
                      }} />

                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
                          <p style={{ fontSize: "13px", fontWeight: 700, color: "white", margin: 0 }}>
                            Table {order.tableNumber}
                          </p>
                          <span style={{
                            fontSize: "9px", fontWeight: 700,
                            padding: "2px 7px", borderRadius: "999px",
                            background: s.bg, color: s.color
                          }}>
                            {s.label}
                          </span>
                          {hasExtras && (
                            <span style={{
                              fontSize: "9px", fontWeight: 700,
                              padding: "2px 7px", borderRadius: "999px",
                              background: "rgba(239,68,68,0.1)",
                              color: "#ef4444"
                            }}>
                              Mods
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", margin: 0 }}>
                          {orderedAt} · {itemCount} item{itemCount !== 1 ? "s" : ""}
                          {" · "}#{order._id?.slice(-6).toUpperCase()}
                        </p>
                      </div>

                      {/* Total */}
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <p style={{ fontSize: "14px", fontWeight: 800, color: "#ff6b00", margin: 0 }}>
                          {order.totalPrice?.toLocaleString()}
                        </p>
                        <p style={{ fontSize: "9px", color: "rgba(255,255,255,0.2)", margin: "1px 0 0" }}>BIF</p>
                      </div>

                      {/* Chevron */}
                      <span style={{
                        color: "rgba(255,255,255,0.2)", fontSize: "12px",
                        transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
                        transition: "transform 0.2s", flexShrink: 0
                      }}>
                        ›
                      </span>
                    </div>

                    {/* ── Expanded Detail ── */}
                    {isOpen && (
                      <div style={{
                        borderTop: "1px solid rgba(255,255,255,0.05)",
                        padding: "14px 16px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        {order.cart?.map((item, i) => {
                          const hasRemoved = item.removedIngredients?.length > 0
                          const hasNote    = !!item.note

                          return (
                            <div key={i} style={{
                              background: "rgba(255,255,255,0.03)",
                              borderRadius: "12px",
                              padding: "12px 14px"
                            }}>
                              {/* Item header */}
                              <div style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                marginBottom: (hasRemoved || hasNote) ? "8px" : 0
                              }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                  {/* Item image */}
                                  {item.image && (
                                    <div style={{
                                      width: "36px", height: "36px",
                                      borderRadius: "8px", overflow: "hidden",
                                      flexShrink: 0, background: "#2a2a2a"
                                    }}>
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                      />
                                    </div>
                                  )}
                                  <div>
                                    <p style={{ fontSize: "13px", fontWeight: 700, color: "white", margin: 0 }}>
                                      {item.name}
                                    </p>
                                    <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", margin: "2px 0 0" }}>
                                      ×{item.quantity} · {item.price?.toLocaleString()} BIF each
                                    </p>
                                  </div>
                                </div>
                                <p style={{ fontSize: "13px", fontWeight: 700, color: "#ff6b00", margin: 0, flexShrink: 0 }}>
                                  {(item.price * item.quantity).toLocaleString()} BIF
                                </p>
                              </div>

                              {/* Removed ingredients */}
                              {hasRemoved && (
                                <div style={{
                                  background: "rgba(239,68,68,0.07)",
                                  border: "1px solid rgba(239,68,68,0.15)",
                                  borderRadius: "8px", padding: "7px 10px",
                                  marginBottom: hasNote ? "6px" : 0
                                }}>
                                  <p style={{ fontSize: "10px", fontWeight: 700, color: "#ef4444", margin: "0 0 3px" }}>
                                    🚫 Removed
                                  </p>
                                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", margin: 0, lineHeight: 1.5 }}>
                                    {item.removedIngredients.join(", ")}
                                  </p>
                                </div>
                              )}

                              {/* Note */}
                              {hasNote && (
                                <div style={{
                                  background: "rgba(245,158,11,0.07)",
                                  border: "1px solid rgba(245,158,11,0.15)",
                                  borderRadius: "8px", padding: "7px 10px"
                                }}>
                                  <p style={{ fontSize: "10px", fontWeight: 700, color: "#f59e0b", margin: "0 0 3px" }}>
                                    📝 Note
                                  </p>
                                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", margin: 0, lineHeight: 1.5 }}>
                                    {item.note}
                                  </p>
                                </div>
                              )}
                            </div>
                          )
                        })}

                        {/* Order total row */}
                        <div style={{
                          display: "flex", justifyContent: "space-between", alignItems: "center",
                          padding: "10px 14px",
                          background: "rgba(255,107,0,0.06)",
                          border: "1px solid rgba(255,107,0,0.1)",
                          borderRadius: "10px"
                        }}>
                          <span style={{ fontSize: "12px", fontWeight: 700, color: "white" }}>
                            Order Total
                          </span>
                          <span style={{ fontSize: "15px", fontWeight: 800, color: "#ff6b00" }}>
                            {order.totalPrice?.toLocaleString()} BIF
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}