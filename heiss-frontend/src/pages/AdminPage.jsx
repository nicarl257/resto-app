import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { io } from "socket.io-client"
import axios from "axios"

export default function AdminPage() {
  const [orders, setOrders] = useState([])
  const navigate = useNavigate()
  const token = localStorage.getItem("adminToken")

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/orders", {
        headers: { Authorization: `Bearer ${token}` }
      })
      setOrders(res.data)
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token")
        navigate("/admin-login")
      }
    }
  }

  useEffect(() => {
    if (!token) {
      navigate("/admin-login")
      return
    }

    fetchOrders()

    const socket = io("http://localhost:5000")

    socket.on("new-order", order => {
      playSound()
      setOrders(prev => [order, ...prev])
    })

    socket.on("order-updated", updatedOrder => {
      setOrders(prev =>
        prev.map(o => String(o._id) === String(updatedOrder._id) ? updatedOrder : o)
      )
    })

    return () => {
      socket.off("new-order")
      socket.off("order-updated")
      socket.disconnect()
    }
  }, [])

  const playSound = () => {
    const audio = new Audio("/bell.mp3")
    audio.play().catch(() => {})
  }

  const changeStatus = async (id, status) => {
    try {
      await axios.put(
        `http://localhost:5000/api/orders/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      )
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token")
        navigate("/admin-login")
      }
    }
  }

  const columns = ["pending", "preparing", "ready", "served"]

  const columnLabel = {
    pending:   "🕐 Pending",
    preparing: "👨‍🍳 Preparing",
    ready:     "✅ Ready",
    served:    "🍽️ Served",
  }

  const columnColor = {
    pending:   "#ff6b00",
    preparing: "#3b82f6",
    ready:     "#22c55e",
    served:    "#6b7280",
  }

  const nextStatus = {
    pending:   { label: "Start Preparing", status: "preparing" },
    preparing: { label: "Mark Ready",      status: "ready" },
    ready:     { label: "Mark Served",     status: "served" },
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0a",
        color: "white",
        fontFamily: "system-ui, sans-serif",
        display: "flex",
        flexDirection: "column"
      }}
    >

      {/* Header */}
      <div style={{
        padding: "32px 24px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0
      }}>
        <div>
          <h1 style={{ fontSize: "18px", fontWeight: 800, margin: 0 }}>Admin Dashboard</h1>
          <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "2px" }}>HEISS Restaurant</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: "#22c55e",
              boxShadow: "0 0 6px #22c55e"
            }} />
            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>Live</span>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("token")
              navigate("/admin-login")
            }}
            style={{
              padding: "6px 14px",
              borderRadius: "10px",
              fontSize: "11px",
              fontWeight: 600,
              background: "rgba(239,68,68,0.1)",
              color: "#ef4444",
              border: "1px solid rgba(239,68,68,0.2)",
              cursor: "pointer"
            }}
          >
            Logout
          </button>
          <button
              onClick={() => navigate("/admin/users")}
              style={{
                padding: "6px 14px",
                borderRadius: "10px",
                fontSize: "11px",
                fontWeight: 600,
                background: "rgba(255,255,255,0.06)",
                color: "rgba(255,255,255,0.5)",
                borderTop: "1px solid rgba(255,255,255,0.08)",
                borderRight: "1px solid rgba(255,255,255,0.08)",  
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                borderLeft: "1px solid rgba(255,255,255,0.08)",
                cursor: "pointer"
              }}
            >
            👥 Users
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{
        display: "flex",
        gap: "12px",
        padding: "16px 24px",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        flexShrink: 0,
        overflowX: "auto"
      }}>
        {columns.map(col => {
          const count = orders.filter(o => o.status === col).length
          const accent = columnColor[col]
          return (
            <div
              key={col}
              style={{
                flexShrink: 0,
                background: "#161616",
                border: `1px solid ${accent}20`,
                borderRadius: "14px",
                padding: "10px 16px",
                minWidth: "100px",
                textAlign: "center"
              }}
            >
              <p style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: accent }}>{count}</p>
              <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", marginTop: "2px", textTransform: "capitalize" }}>{col}</p>
            </div>
          )
        })}
        <div
          style={{
            flexShrink: 0,
            background: "#161616",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "14px",
            padding: "10px 16px",
            minWidth: "100px",
            textAlign: "center"
          }}
        >
          <p style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: "white" }}>{orders.length}</p>
          <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", marginTop: "2px" }}>Total</p>
        </div>
      </div>

      {/* Columns */}
      <div style={{
        display: "flex",
        gap: "12px",
        padding: "16px",
        overflowX: "auto",
        flex: 1,
        alignItems: "flex-start"
      }}>
        {columns.map(col => {
          const colOrders = orders.filter(o => o.status === col)
          const accent = columnColor[col]
          const action = nextStatus[col]

          return (
            <div
              key={col}
              style={{
                flexShrink: 0,
                width: "280px",
                display: "flex",
                flexDirection: "column",
                gap: "12px"
              }}
            >
              {/* Column Header */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 4px"
              }}>
                <h2 style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.7)",
                  margin: 0
                }}>
                  {columnLabel[col]}
                </h2>
                <span style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.4)"
                }}>
                  {colOrders.length}
                </span>
              </div>

              {/* Empty state */}
              {colOrders.length === 0 && (
                <div style={{
                  height: "80px",
                  borderRadius: "16px",
                  border: "1px dashed rgba(255,255,255,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.15)" }}>No orders</p>
                </div>
              )}

              {/* Order Cards */}
              {colOrders.map(order => {
                const itemCount = order.cart?.reduce((s, i) => s + i.quantity, 0) || 0
                return (
                  <div
                    key={order._id}
                    style={{
                      background: "#161616",
                      border: `1px solid ${accent}25`,
                      borderRadius: "20px",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px"
                    }}
                  >

                    {/* Top row */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: "15px", margin: 0 }}>
                          Table {order.tableNumber}
                        </p>
                        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", marginTop: "2px" }}>
                          #{order._id?.slice(-6).toUpperCase()} · {new Date(order.createdAt).toLocaleTimeString("en-GB", {
                            hour: "2-digit", minute: "2-digit"
                          })}
                        </p>
                      </div>
                      <span style={{
                        fontSize: "10px",
                        fontWeight: 600,
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: `${accent}18`,
                        color: accent
                      }}>
                        {order.status}
                      </span>
                    </div>

                    {/* Divider */}
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }} />

                    {/* Items */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {order.cart?.map((item, i) => (
                        <div key={i} style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between"
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div style={{
                              width: "6px", height: "6px",
                              borderRadius: "50%",
                              background: accent,
                              flexShrink: 0
                            }} />
                            <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)", fontWeight: 500 }}>
                              {item.name}
                            </span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>
                              ×{item.quantity}
                            </span>
                            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)" }}>
                              {(item.price * item.quantity).toLocaleString()} BIF
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {order.cart?.some(item => item.removedIngredients?.length > 0 || item.note) && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }} />
                        {order.cart.map((item, i) => (
                          (item.removedIngredients?.length > 0 || item.note) ? (
                            <div
                              key={`extras-${i}`}
                              style={{
                                background: "rgba(255,255,255,0.03)",
                                borderRadius: "14px",
                                padding: "10px",
                                fontSize: "12px",
                                color: "rgba(255,255,255,0.65)"
                              }}
                            >
                              <p style={{ margin: 0, fontWeight: 600, color: "white" }}>{item.name}</p>
                              {item.removedIngredients?.length > 0 && (
                                <p style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
                                  <strong>No:</strong> {item.removedIngredients.join(", ")}
                                </p>
                              )}
                              {item.note && (
                                <p style={{ margin: "6px 0 0", lineHeight: 1.5 }}>
                                  <strong>Note:</strong> {item.note}
                                </p>
                              )}
                            </div>
                          ) : null
                        ))}
                      </div>
                    )}
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }} />
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", margin: 0 }}>
                          {itemCount} item{itemCount !== 1 ? "s" : ""}
                        </p>
                        <p style={{ fontSize: "15px", fontWeight: 700, margin: "2px 0 0" }}>
                          {order.totalPrice?.toLocaleString()}
                          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", fontWeight: 400, marginLeft: "3px" }}>
                            BIF
                          </span>
                        </p>
                      </div>

                      <div style={{ display: "flex", gap: "8px" }}>
                        {order.status !== "served" && order.status !== "cancelled" && (
                          <button
                            onClick={() => changeStatus(order._id, "cancelled")}
                            style={{
                              padding: "7px 12px",
                              borderRadius: "10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              background: "rgba(239,68,68,0.1)",
                              color: "#ef4444",
                              border: "1px solid rgba(239,68,68,0.2)",
                              cursor: "pointer"
                            }}
                          >
                            Cancel
                          </button>
                        )}

                        {action && (
                          <button
                            onClick={() => changeStatus(order._id, action.status)}
                            style={{
                              padding: "7px 12px",
                              borderRadius: "10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              background: `${accent}18`,
                              color: accent,
                              border: `1px solid ${accent}35`,
                              cursor: "pointer"
                            }}
                          >
                            {action.label}
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}