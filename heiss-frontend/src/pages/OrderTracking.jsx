import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { io } from "socket.io-client"

const socket = io("http://localhost:5000")

export default function OrderTracking() {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const { id } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    fetchOrder()
    socket.on("order-updated", updatedOrder => {
      if (String(updatedOrder._id) === String(id)) {
        setOrder(updatedOrder)
      }
    })
    return () => socket.off("order-updated")
  }, [id])

  const fetchOrder = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}`)
      const data = await res.json()
      if (res.ok) setOrder(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const steps = ["pending", "preparing", "ready", "served"]

  const stepLabel = {
    pending:   "Received",
    preparing: "Preparing",
    ready:     "Ready",
    served:    "Served",
    cancelled: "Cancelled"
  }

  const stepIcon = {
    pending:   "🕐",
    preparing: "👨‍🍳",
    ready:     "✅",
    served:    "🍽️",
    cancelled: "❌"
  }

  const currentStep = steps.indexOf(order?.status)

  if (loading) return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f0f",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px" }}>Loading your order...</p>
    </div>
  )

  if (!order) return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f0f",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "12px"
    }}>
      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px" }}>Order not found</p>
      <button
        onClick={() => navigate("/menu")}
        style={{ color: "#ff6b00", background: "none", border: "none", fontSize: "14px", cursor: "pointer" }}
      >
        Back to menu →
      </button>
    </div>
  )

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f0f",
      fontFamily: "system-ui, sans-serif",
      paddingBottom: "100px"
    }}>

      {/* Header */}
      <div style={{
        background: order.status === "cancelled"
          ? "linear-gradient(135deg, #ef4444, #dc2626)"
          : "linear-gradient(135deg, #ff6b00, #ff9a3c)",
        padding: "48px 24px 24px",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          position: "absolute", top: "-20px", right: "-20px",
          width: "120px", height: "120px",
          borderRadius: "50%", background: "rgba(255,255,255,0.1)"
        }} />
        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px", margin: "0 0 4px" }}>
          Table {order.tableNumber}
        </p>
        <h1 style={{ color: "white", fontSize: "26px", fontWeight: 800, margin: "0 0 4px" }}>
          {stepIcon[order.status]} {order.status === "pending" ? "Order Received" :
            order.status === "preparing" ? "Being Prepared" :
            order.status === "ready" ? "Ready to Serve" :
            order.status === "served" ? "Served" : "Cancelled"}
        </h1>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "11px", margin: 0 }}>
          Order #{order._id?.slice(-6).toUpperCase()}
        </p>
      </div>

      <div style={{ padding: "16px" }}>

        {/* Progress Tracker */}
        {order.status !== "cancelled" && (
          <div style={{
            background: "#1a1a1a",
            borderRadius: "20px",
            padding: "20px 16px",
            marginBottom: "12px",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <p style={{
              fontSize: "10px",
              color: "rgba(255,255,255,0.3)",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              fontWeight: 600,
              marginBottom: "20px"
            }}>
              Order Progress
            </p>

            {/* Steps */}
            <div style={{ position: "relative" }}>

              {/* Background line */}
              <div style={{
                position: "absolute",
                top: "18px",
                left: "36px",
                height: "2px",
                background: "rgba(255,255,255,0.08)",
                zIndex: 1,
                width: "calc(100% - 72px)"
              }} />

              {/* Progress fill */}
              <div style={{
                position: "absolute",
                top: "18px",
                left: "36px",
                height: "2px",
                background: "white",
                zIndex: 1,
                transition: "width 0.7s ease",
                width:  currentStep === 1
                    ? "25%" // stops after first circle
                    : currentStep === 2
                    ? "50%" // stops after second
                    : currentStep === 3
                    ? "75%" // stops before last
                    : currentStep === 4
                    ? "100%" // reaches last circle
                    : "0%",

              }} />

              {/* Step circles */}
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                position: "relative",
                zIndex: 1
              }}>
                {steps.map((step, index) => {
                  const done = index <= currentStep
                  return (
                    <div key={step} style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      flex: 1
                    }}>
                      {/* Circle */}
                      <div style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: done ? "#ff6b00" : "#2a2a2a",
                        border: done ? "none" : "1px solid rgba(255,255,255,0.1)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: done ? "14px" : "16px",
                        boxShadow: done ? "0 0 12px rgba(255,107,0,0.4)" : "none",
                        transition: "all 0.5s ease",
                        flexShrink: 0
                      }}>
                        {done ? "✓" : stepIcon[step]}
                      </div>

                      {/* Label */}
                      <p style={{
                        fontSize: "9px",
                        color: done ? "#ff6b00" : "rgba(255,255,255,0.2)",
                        fontWeight: 600,
                        textAlign: "center",
                        margin: 0,
                        lineHeight: "1.3"
                      }}>
                        {stepLabel[step]}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Cancelled */}
        {order.status === "cancelled" && (
          <div style={{
            background: "#1a1a1a",
            borderRadius: "20px",
            padding: "20px",
            marginBottom: "12px",
            border: "1px solid rgba(239,68,68,0.2)",
            textAlign: "center"
          }}>
            <p style={{ color: "#ef4444", fontWeight: 600, fontSize: "14px", margin: "0 0 4px" }}>
              Your order was cancelled
            </p>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "12px", margin: 0 }}>
              Please contact staff for assistance
            </p>
          </div>
        )}

        {/* Order Summary */}
        <div style={{
          background: "#1a1a1a",
          borderRadius: "20px",
          overflow: "hidden",
          marginBottom: "12px",
          border: "1px solid rgba(255,255,255,0.06)"
        }}>
          <div style={{
            padding: "14px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.05)"
          }}>
            <p style={{
              fontSize: "10px",
              color: "rgba(255,255,255,0.3)",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              fontWeight: 600,
              margin: 0
            }}>
              Order Summary
            </p>
          </div>

          {order.cart?.map((item, i) => (
            <div key={i} style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 16px",
              borderBottom: i !== order.cart.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none"
            }}>
              <div>
                <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "13px", fontWeight: 500, margin: "0 0 2px" }}>
                  {item.name}
                </p>
                <p style={{ color: "rgba(255,255,255,0.25)", fontSize: "11px", margin: 0 }}>
                  {item.price?.toLocaleString()} BIF each
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", margin: "0 0 2px" }}>
                  ×{item.quantity}
                </p>
                <p style={{ color: "#ff6b00", fontSize: "13px", fontWeight: 700, margin: 0 }}>
                  {(item.price * item.quantity).toLocaleString()} BIF
                </p>
              </div>
            </div>
          ))}

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "14px 16px",
            background: "rgba(255,107,0,0.06)",
            borderTop: "1px solid rgba(255,107,0,0.1)"
          }}>
            <span style={{ color: "white", fontSize: "14px", fontWeight: 700 }}>Total</span>
            <span style={{ color: "#ff6b00", fontSize: "16px", fontWeight: 800 }}>
              {order.totalPrice?.toLocaleString()} BIF
            </span>
          </div>
        </div>

        {/* Back Button */}
        <button
          onClick={() => navigate("/menu")}
          style={{
            width: "100%",
            padding: "16px",
            background: "#1a1a1a",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "16px",
            color: "rgba(255,255,255,0.4)",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer"
          }}
        >
          ← Back to Menu
        </button>

      </div>
    </div>
  )
}