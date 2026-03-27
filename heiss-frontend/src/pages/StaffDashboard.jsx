import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { io } from "socket.io-client"

const socket = io("http://localhost:5000")

export default function StaffDashboard() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("orders")
  const navigate = useNavigate()

  const staff = JSON.parse(localStorage.getItem("staff") || "null")
  const token = localStorage.getItem("staffToken")

  const canConfirmPayment = staff?.role === "cashier" || staff?.role === "manager"

  useEffect(() => {
    if (!token || !staff) {
      navigate("/staff/login")
      return
    }

    fetchOrders()

    socket.on("new-order", order => {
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
    }
  }, [])

  const fetchOrders = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/orders")
      const data = await res.json()
      if (res.ok) setOrders(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("staffToken")
    localStorage.removeItem("staff")
    navigate("/staff/login")
  }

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

  const activeOrders = orders.filter(o => !["served", "cancelled"].includes(o.status))
  const historyOrders = orders.filter(o => ["served", "cancelled"].includes(o.status))
  const displayOrders = activeTab === "orders" ? activeOrders : historyOrders

  if (!staff) return null

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      fontFamily: "system-ui, sans-serif",
      color: "white"
    }}>

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
        padding: "48px 20px 70px",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          position: "absolute",
          top: "-40px", right: "-40px",
          width: "160px", height: "160px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.1)"
        }} />
        <div style={{
          position: "absolute",
          bottom: "-20px", left: "-20px",
          width: "100px", height: "100px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)"
        }} />

        <div style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Profile picture */}
            <div style={{
              width: "52px",
              height: "52px",
              borderRadius: "16px",
              overflow: "hidden",
              flexShrink: 0,
              background: "rgba(255,255,255,0.2)",
              border: "2px solid rgba(255,255,255,0.4)"
            }}>
              {staff.profilePicture ? (
                <img
                  src={staff.profilePicture}
                  alt={staff.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div style={{
                  width: "100%", height: "100%",
                  display: "flex", alignItems: "center",
                  justifyContent: "center",
                  fontSize: "20px", fontWeight: 800, color: "white"
                }}>
                  {staff.name[0].toUpperCase()}
                </div>
              )}
            </div>

            <div>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)", margin: "0 0 2px" }}>
                Welcome back,
              </p>
              <h1 style={{ fontSize: "20px", fontWeight: 800, color: "white", margin: "0 0 2px" }}>
                {staff.name}
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{
                  fontSize: "10px",
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.2)",
                  color: "white",
                  textTransform: "capitalize"
                }}>
                  {staff.role}
                </span>
                <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)" }}>
                  ID: {staff.staffId}
                </span>
              </div>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              padding: "8px 14px",
              borderRadius: "12px",
              background: "rgba(0,0,0,0.2)",
              color: "white",
              fontWeight: 600,
              fontSize: "12px",
              borderTop: "none",
              borderRight: "none",
              borderBottom: "none",
              borderLeft: "none",
              cursor: "pointer"
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ padding: "0 16px", marginTop: "-40px", position: "relative", zIndex: 10 }}>

        {/* Stats */}
        <div style={{
          background: "#1a1a1a",
          borderRadius: "20px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          borderLeft: "1px solid rgba(255,255,255,0.06)",
          marginBottom: "16px",
          overflow: "hidden",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>
            {[
              { value: activeOrders.length, label: "Active", color: "#ff6b00" },
              { value: orders.filter(o => o.status === "ready").length, label: "Ready", color: "#22c55e" },
              { value: orders.filter(o => o.status === "served").length, label: "Served", color: "#6b7280" }
            ].map((stat, i) => (
              <div
                key={i}
                style={{
                  padding: "16px 12px",
                  textAlign: "center",
                  borderRight: i < 2 ? "1px solid rgba(255,255,255,0.06)" : "none"
                }}
              >
                <p style={{ fontSize: "22px", fontWeight: 800, color: stat.color, margin: "0 0 4px" }}>
                  {stat.value}
                </p>
                <p style={{
                  fontSize: "9px",
                  color: "rgba(255,255,255,0.3)",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  margin: 0,
                  fontWeight: 600
                }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Live indicator */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          marginBottom: "12px"
        }}>
          <div style={{
            width: "6px", height: "6px",
            borderRadius: "50%",
            background: "#22c55e",
            boxShadow: "0 0 6px #22c55e"
          }} />
          <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>
            Live updates enabled
          </span>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex",
          gap: "8px",
          marginBottom: "16px"
        }}>
          {[
            { id: "orders", label: `Active Orders (${activeOrders.length})` },
            { id: "history", label: `History (${historyOrders.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: "10px",
                borderRadius: "12px",
                background: activeTab === tab.id ? "#ff6b00" : "rgba(255,255,255,0.05)",
                color: activeTab === tab.id ? "white" : "rgba(255,255,255,0.4)",
                fontWeight: 600,
                fontSize: "12px",
                borderTop: "none",
                borderRight: "none",
                borderBottom: "none",
                borderLeft: "none",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders list */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.2)", fontSize: "13px" }}>
            Loading orders...
          </div>
        ) : displayOrders.length === 0 ? (
          <div style={{
            background: "#1a1a1a",
            borderRadius: "20px",
            padding: "48px 24px",
            textAlign: "center",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            borderRight: "1px solid rgba(255,255,255,0.06)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            borderLeft: "1px solid rgba(255,255,255,0.06)",
            marginBottom: "100px"
          }}>
            <p style={{ fontSize: "32px", margin: "0 0 12px" }}>
              {activeTab === "orders" ? "🎉" : "📋"}
            </p>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", margin: 0 }}>
              {activeTab === "orders" ? "No active orders" : "No order history yet"}
            </p>
          </div>
        ) : (
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            paddingBottom: "100px"
          }}>
            {displayOrders.map(order => {
              const s = statusConfig(order.status)
              const itemCount = order.cart?.reduce((sum, i) => sum + i.quantity, 0) || 0

              return (
                <div
                  key={order._id}
                  style={{
                    background: "#1a1a1a",
                    borderRadius: "20px",
                    overflow: "hidden",
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    borderRight: "1px solid rgba(255,255,255,0.06)",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    borderLeft: "1px solid rgba(255,255,255,0.06)"
                  }}
                >
                  {/* Accent line */}
                  <div style={{ height: "3px", background: s.color, opacity: 0.6 }} />

                  <div style={{ padding: "14px 16px" }}>

                    {/* Top row */}
                    <div style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      marginBottom: "12px"
                    }}>
                      <div>
                        <p style={{ fontSize: "15px", fontWeight: 700, color: "white", margin: "0 0 3px" }}>
                          Table {order.tableNumber}
                        </p>
                        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", margin: 0 }}>
                          #{order._id?.slice(-6).toUpperCase()} · {new Date(order.createdAt).toLocaleTimeString("en-GB", {
                            hour: "2-digit", minute: "2-digit"
                          })}
                        </p>
                      </div>
                      <span style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        padding: "4px 10px",
                        borderRadius: "999px",
                        background: s.bg,
                        color: s.color
                      }}>
                        {s.label}
                      </span>
                    </div>

                    {/* Items */}
                    <div style={{
                      background: "rgba(255,255,255,0.03)",
                      borderRadius: "12px",
                      padding: "10px 12px",
                      marginBottom: "12px"
                    }}>
                      {order.cart?.map((item, i) => (
                        <div
                          key={i}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            paddingBottom: i !== order.cart.length - 1 ? "6px" : 0,
                            marginBottom: i !== order.cart.length - 1 ? "6px" : 0,
                            borderBottom: i !== order.cart.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div style={{
                              width: "5px", height: "5px",
                              borderRadius: "50%",
                              background: s.color,
                              flexShrink: 0
                            }} />
                            <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.8)", fontWeight: 500 }}>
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

                    {/* Footer */}
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between"
                    }}>
                      <div>
                        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", margin: "0 0 2px" }}>
                          {itemCount} item{itemCount !== 1 ? "s" : ""}
                        </p>
                        <p style={{ fontSize: "15px", fontWeight: 800, color: "#ff6b00", margin: 0 }}>
                          {order.totalPrice?.toLocaleString()} BIF
                        </p>
                      </div>

                      {/* Cash confirm button — cashier and manager only */}
                      {canConfirmPayment && order.paymentMethod === "cash" && order.paymentStatus === "pending_collection" && (
                        <button
                          onClick={async () => {
                            try {
                              await fetch(`http://localhost:5000/api/orders/${order._id}/confirm-cash`, {
                                method: "PUT",
                                headers: {
                                  "Content-Type": "application/json",
                                  Authorization: `Bearer ${token}`
                                },
                                body: JSON.stringify({ collectedBy: staff.staffId })
                              })
                            } catch (err) {
                              console.error(err)
                            }
                          }}
                          style={{
                            padding: "8px 14px",
                            borderRadius: "12px",
                            background: "rgba(34,197,94,0.12)",
                            color: "#22c55e",
                            fontWeight: 700,
                            fontSize: "12px",
                            borderTop: "1px solid rgba(34,197,94,0.2)",
                            borderRight: "1px solid rgba(34,197,94,0.2)",
                            borderBottom: "1px solid rgba(34,197,94,0.2)",
                            borderLeft: "1px solid rgba(34,197,94,0.2)",
                            cursor: "pointer"
                          }}
                        >
                          ✓ Confirm Cash
                        </button>
                      )}
                    </div>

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