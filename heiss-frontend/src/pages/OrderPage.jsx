import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { io } from "socket.io-client"

const socket = io("http://localhost:5000")

function OrderPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem("user") || "null")
  const token = localStorage.getItem("token")

  useEffect(() => {
    if (!user || !token) return
    fetchOrders()

    socket.on("order-updated", updatedOrder => {
      setOrders(prev =>
        prev.map(o =>
          String(o._id) === String(updatedOrder._id) ? updatedOrder : o
        )
      )
    })

    socket.on("new-order", newOrder => {
      if (String(newOrder.userId) === String(user.id)) {
        setOrders(prev => [newOrder, ...prev])
      }
    })

    return () => {
      socket.off("order-updated")
      socket.off("new-order")
    }
  }, [])

  const fetchOrders = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/orders/mine", {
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

  // NOT LOGGED IN
  if (!user || !token) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#0f0f0f",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "system-ui, sans-serif"
      }}>
        <div style={{
          background: "#1a1a1a",
          borderRadius: "24px",
          padding: "40px 24px",
          textAlign: "center",
          border: "1px solid rgba(255,255,255,0.06)",
          width: "100%",
          maxWidth: "320px"
        }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔒</div>
          <h2 style={{ color: "white", fontSize: "18px", fontWeight: 700, margin: "0 0 8px" }}>
            Sign in to view orders
          </h2>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "13px", margin: "0 0 24px" }}>
            You need an account to track your order history
          </p>
          <button
            onClick={() => navigate("/login")}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
              color: "white",
              fontWeight: 700,
              fontSize: "14px",
              border: "none",
              cursor: "pointer",
              marginBottom: "10px",
              boxShadow: "0 4px 20px rgba(255,107,0,0.3)"
            }}
          >
            Log In
          </button>
          <button
            onClick={() => navigate("/signup")}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "14px",
              background: "transparent",
              color: "#ff6b00",
              fontWeight: 700,
              fontSize: "14px",
              border: "1px solid rgba(255,107,0,0.3)",
              cursor: "pointer"
            }}
          >
            Create Account
          </button>
        </div>
      </div>
    )
  }

  // LOADING
  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#0f0f0f",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif"
      }}>
        <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px" }}>Loading your orders...</p>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f0f",
      fontFamily: "system-ui, sans-serif",
      paddingBottom: "100px"
    }}>

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
        padding: "48px 20px 24px",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          position: "absolute",
          top: "-20px", right: "-20px",
          width: "120px", height: "120px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.1)"
        }} />
        <div style={{
          position: "absolute",
          bottom: "-30px", left: "20px",
          width: "80px", height: "80px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)"
        }} />
        <div style={{ position: "relative" }}>
          <h1 style={{
            fontSize: "28px",
            fontWeight: 800,
            margin: "0 0 4px",
            color: "white"
          }}>
            My Orders
          </h1>
          <p style={{
            fontSize: "12px",
            color: "rgba(255,255,255,0.7)",
            margin: 0
          }}>
            {user.name}
          </p>
        </div>
      </div>

      <div style={{ padding: "16px" }}>

        {/* Empty */}
        {orders.length === 0 ? (
          <div style={{
            background: "#1a1a1a",
            borderRadius: "20px",
            padding: "48px 24px",
            textAlign: "center",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🛍️</div>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px", margin: "0 0 16px" }}>
              No orders yet
            </p>
            <button
              onClick={() => navigate("/menu")}
              style={{
                padding: "10px 24px",
                borderRadius: "12px",
                background: "#ff6b00",
                color: "white",
                fontWeight: 700,
                fontSize: "13px",
                border: "none",
                cursor: "pointer"
              }}
            >
              Browse Menu →
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {orders.map(order => {
              const s = statusConfig(order.status)
              return (
                <div
                  key={order._id}
                  onClick={() => navigate(`/track/${order._id}`)}
                  style={{
                    background: "#1a1a1a",
                    borderRadius: "20px",
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.06)",
                    cursor: "pointer",
                    transition: "transform 0.15s",
                    active: { transform: "scale(0.99)" }
                  }}
                >
                  {/* Colored top accent line */}
                  <div style={{
                    height: "3px",
                    background: s.color,
                    opacity: 0.6
                  }} />

                  <div style={{ padding: "14px 16px" }}>

                    {/* Top row */}
                    <div style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      marginBottom: "10px"
                    }}>
                      <div>
                        <p style={{
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "white",
                          margin: "0 0 3px"
                        }}>
                          Table {order.tableNumber}
                        </p>
                        <p style={{
                          fontSize: "11px",
                          color: "rgba(255,255,255,0.3)",
                          margin: 0
                        }}>
                          {new Date(order.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </p>
                      </div>
                      <span style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        padding: "4px 10px",
                        borderRadius: "999px",
                        background: s.bg,
                        color: s.color,
                        flexShrink: 0
                      }}>
                        {s.label}
                      </span>
                    </div>

                    {/* Items preview */}
                    <div style={{
                      background: "rgba(255,255,255,0.03)",
                      borderRadius: "12px",
                      padding: "10px 12px",
                      marginBottom: "10px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px"
                    }}>
                      {order.cart?.slice(0, 3).map((item, i) => (
                        <div key={i} style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center"
                        }}>
                          <p style={{
                            fontSize: "12px",
                            color: "rgba(255,255,255,0.6)",
                            margin: 0
                          }}>
                            {item.quantity}× {item.name}
                          </p>
                          <p style={{
                            fontSize: "11px",
                            color: "rgba(255,255,255,0.25)",
                            margin: 0
                          }}>
                            {(item.price * item.quantity).toLocaleString()} BIF
                          </p>
                        </div>
                      ))}
                      {order.cart?.length > 3 && (
                        <p style={{
                          fontSize: "11px",
                          color: "rgba(255,255,255,0.2)",
                          margin: 0
                        }}>
                          +{order.cart.length - 3} more items
                        </p>
                      )}
                    </div>

                    {/* Bottom row */}
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}>
                      <p style={{
                        fontSize: "11px",
                        color: "rgba(255,255,255,0.25)",
                        margin: 0
                      }}>
                        {order.cart?.length} item{order.cart?.length !== 1 ? "s" : ""} · tap to track
                      </p>
                      <p style={{
                        fontSize: "15px",
                        fontWeight: 800,
                        color: "#ff6b00",
                        margin: 0
                      }}>
                        {order.totalPrice?.toLocaleString()} BIF
                      </p>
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

export default OrderPage