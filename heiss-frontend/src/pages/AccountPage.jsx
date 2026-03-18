import { useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { FaShoppingBag, FaHeart, FaSignOutAlt, FaChevronRight, FaUser, FaStar, FaClipboardList } from "react-icons/fa"
import { io } from "socket.io-client"

const socket = io("http://localhost:5000")

function AccountPage() {
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (!stored) {
      navigate("/login")
      return
    }
    setUser(JSON.parse(stored))
    fetchOrders()

    socket.on("order-updated", updatedOrder => {
      setOrders(prev =>
        prev.map(o => String(o._id) === String(updatedOrder._id) ? updatedOrder : o)
      )
    })

    socket.on("new-order", newOrder => {
      const u = JSON.parse(localStorage.getItem("user") || "null")
      if (String(newOrder.userId) === String(u?.id)) {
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
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:5000/api/orders/mine", {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) setOrders(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingOrders(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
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

  const totalSpent = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0)

  if (!user) return null

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f0f",
      fontFamily: "system-ui, sans-serif",
      color: "white",
      paddingBottom: "100px"
    }}>

      {/* ── Hero Header ── */}
      <div style={{
        background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
        padding: "48px 20px 70px",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Decorative circles */}
        <div style={{
          position: "absolute",
          top: "-40px", right: "-40px",
          width: "180px", height: "180px",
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
          gap: "16px"
        }}>
          {/* Avatar */}
          <div style={{
            width: "64px",
            height: "64px",
            minWidth: "64px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.2)",
            border: "3px solid rgba(255,255,255,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "26px",
            fontWeight: 800,
            color: "white",
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
          }}>
            {user.name[0].toUpperCase()}
          </div>

          <div style={{ minWidth: 0 }}>
            <p style={{
              fontSize: "12px",
              color: "rgba(255,255,255,0.7)",
              margin: "0 0 2px"
            }}>
              Welcome back,
            </p>
            <h1 style={{
              fontSize: "24px",
              fontWeight: 800,
              color: "white",
              margin: "0 0 2px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
              {user.name}
            </h1>
            <p style={{
              fontSize: "11px",
              color: "rgba(255,255,255,0.55)",
              margin: 0,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
              {user.email}
            </p>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px" }}>

        {/* ── Stats Card ── */}
        <div style={{
          background: "#1a1a1a",
          borderRadius: "20px",
          border: "1px solid rgba(255,255,255,0.06)",
          marginTop: "-18px",
          marginBottom: "16px",
          overflow: "hidden",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            divideX: "1px solid rgba(255,255,255,0.06)"
          }}>
            {[
              { value: orders.length, label: "Orders", color: "white" },
              { value: user.loyaltyPoints ?? 0, label: "Points", color: "#ff6b00" },
              {
                value: totalSpent >= 1000
                  ? `${(totalSpent / 1000).toFixed(0)}K`
                  : totalSpent,
                label: "BIF Spent",
                color: "white"
              }
            ].map((stat, i) => (
              <div
                key={i}
                style={{
                  padding: "18px 12px",
                  textAlign: "center",
                  borderRight: i < 2 ? "1px solid rgba(255,255,255,0.06)" : "none"
                }}
              >
                <p style={{
                  fontSize: "22px",
                  fontWeight: 800,
                  color: stat.color,
                  margin: "0 0 4px"
                }}>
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

        {/* ── Quick Actions ── */}
        <p style={{
          fontSize: "10px",
          color: "rgba(255,255,255,0.3)",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          fontWeight: 600,
          marginBottom: "10px"
        }}>
          Quick Actions
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
          marginBottom: "24px"
        }}>
          {/* Order Now */}
          <div
            onClick={() => navigate("/menu")}
            style={{
              background: "#1a1a1a",
              borderRadius: "16px",
              padding: "16px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              border: "1px solid rgba(255,255,255,0.06)",
              cursor: "pointer"
            }}
          >
            <div style={{
              width: "38px",
              height: "38px",
              minWidth: "38px",
              borderRadius: "12px",
              background: "rgba(255,107,0,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <FaShoppingBag style={{ color: "#ff6b00", fontSize: "15px" }} />
            </div>
            <span style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "rgba(255,255,255,0.8)"
            }}>
              Order Now
            </span>
          </div>

          {/* Favourites */}
          <div
            style={{
              background: "#1a1a1a",
              borderRadius: "16px",
              padding: "16px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              border: "1px solid rgba(255,255,255,0.06)",
              cursor: "pointer"
            }}
          >
            <div style={{
              width: "38px",
              height: "38px",
              minWidth: "38px",
              borderRadius: "12px",
              background: "rgba(239,68,68,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <FaHeart style={{ color: "#ef4444", fontSize: "15px" }} />
            </div>
            <span style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "rgba(255,255,255,0.8)"
            }}>
              Favourites
            </span>
          </div>
        </div>

        {/* ── Order History ── */}
        <p style={{
          fontSize: "10px",
          color: "rgba(255,255,255,0.3)",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          fontWeight: 600,
          marginBottom: "10px"
        }}>
          Order History
        </p>

        {loadingOrders ? (
          <div style={{
            background: "#1a1a1a",
            borderRadius: "16px",
            padding: "32px",
            textAlign: "center",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{ color: "rgba(255,255,255,0.2)", fontSize: "13px", margin: 0 }}>
              Loading...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            background: "#1a1a1a",
            borderRadius: "16px",
            padding: "32px",
            textAlign: "center",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{ color: "rgba(255,255,255,0.2)", fontSize: "13px", margin: "0 0 12px" }}>
              No orders yet
            </p>
            <button
              onClick={() => navigate("/menu")}
              style={{
                padding: "8px 20px",
                borderRadius: "10px",
                background: "#ff6b00",
                color: "white",
                fontWeight: 700,
                fontSize: "12px",
                border: "none",
                cursor: "pointer"
              }}
            >
              Browse menu →
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
            {orders.map(order => {
              const s = statusConfig(order.status)
              return (
                <div
                  key={order._id}
                  onClick={() => navigate(`/track/${order._id}`)}
                  style={{
                    background: "#1a1a1a",
                    borderRadius: "16px",
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.06)",
                    cursor: "pointer"
                  }}
                >
                  {/* Accent line */}
                  <div style={{ height: "3px", background: s.color, opacity: 0.5 }} />

                  <div style={{ padding: "12px 14px" }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "8px"
                    }}>
                      <div>
                        <p style={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "white",
                          margin: "0 0 2px"
                        }}>
                          Table {order.tableNumber}
                        </p>
                        <p style={{
                          fontSize: "10px",
                          color: "rgba(255,255,255,0.25)",
                          margin: 0
                        }}>
                          {new Date(order.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric", month: "short",
                            hour: "2-digit", minute: "2-digit"
                          })}
                        </p>
                      </div>
                      <span style={{
                        fontSize: "10px",
                        fontWeight: 700,
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: s.bg,
                        color: s.color
                      }}>
                        {s.label}
                      </span>
                    </div>

                    {/* Items preview */}
                    <div style={{ marginBottom: "8px" }}>
                      {order.cart?.slice(0, 2).map((item, i) => (
                        <p key={i} style={{
                          fontSize: "11px",
                          color: "rgba(255,255,255,0.35)",
                          margin: "0 0 2px"
                        }}>
                          {item.quantity}× {item.name}
                        </p>
                      ))}
                      {order.cart?.length > 2 && (
                        <p style={{
                          fontSize: "10px",
                          color: "rgba(255,255,255,0.2)",
                          margin: 0
                        }}>
                          +{order.cart.length - 2} more
                        </p>
                      )}
                    </div>

                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderTop: "1px solid rgba(255,255,255,0.04)",
                      paddingTop: "8px"
                    }}>
                      <p style={{
                        fontSize: "10px",
                        color: "rgba(255,255,255,0.2)",
                        margin: 0
                      }}>
                        {order.cart?.length} item{order.cart?.length !== 1 ? "s" : ""}
                      </p>
                      <p style={{
                        fontSize: "14px",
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

        {/* ── Logout ── */}
        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "14px 16px",
            background: "#1a1a1a",
            border: "1px solid rgba(239,68,68,0.15)",
            borderRadius: "16px",
            cursor: "pointer",
            width: "auto"
          }}
        >
          <div style={{
            width: "36px",
            height: "36px",
            minWidth: "36px",
            borderRadius: "10px",
            background: "rgba(239,68,68,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <FaSignOutAlt style={{ color: "#ef4444", fontSize: "14px" }} />
          </div>
          <span style={{
            fontSize: "13px",
            fontWeight: 600,
            color: "#ef4444"
          }}>
            Log Out
          </span>
          <FaChevronRight style={{
            color: "rgba(239,68,68,0.3)",
            fontSize: "11px",
            marginLeft: "4px"
          }} />
        </button>

      </div>
    </div>
  )
}

export default AccountPage