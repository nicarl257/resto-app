import { useNavigate } from "react-router-dom"

function CartPage({ cart, setCart }) {
  const navigate = useNavigate()

  const handleConfirmOrder = async () => {
    const tableNumber = localStorage.getItem("tableNumber")
    const user = JSON.parse(localStorage.getItem("user") || "null")
    const token = localStorage.getItem("token")

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` })
        },
        body: JSON.stringify({
          tableNumber,
          cart,
          userId: user?.id || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error)
        return
      }

      localStorage.setItem("orderId", data._id)
      setCart([])
      localStorage.removeItem("cart")
      navigate(`/track/${data._id}`)

    } catch (error) {
      console.error(error)
      alert("Failed to connect to server")
    }
  }

  const tableNumber = localStorage.getItem("tableNumber")

  const increaseQuantity = (id) => {
    setCart(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    )
  }

  const decreaseQuantity = (id) => {
    setCart(prev =>
      prev
        .map(item =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f0f",
      fontFamily: "system-ui, sans-serif",
      color: "white",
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
            Your Order
          </h1>
          {tableNumber && (
            <p style={{
              fontSize: "12px",
              color: "rgba(255,255,255,0.7)",
              margin: 0
            }}>
              📍 Table {tableNumber}
            </p>
          )}
        </div>
      </div>

      <div style={{ padding: "16px" }}>

        {/* Empty State */}
        {cart.length === 0 ? (
          <div style={{
            background: "#1a1a1a",
            borderRadius: "20px",
            padding: "48px 24px",
            textAlign: "center",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <div style={{
              fontSize: "48px",
              marginBottom: "12px"
            }}>🛒</div>
            <p style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: "14px",
              margin: "0 0 16px"
            }}>
              Your cart is empty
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
              Browse Menu
            </button>
          </div>
        ) : (
          <>

            {/* Items */}
            <div style={{
              background: "#1a1a1a",
              borderRadius: "20px",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.06)",
              marginBottom: "12px"
            }}>
              {cart.map((item, index) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "14px 16px",
                    borderBottom: index !== cart.length - 1
                      ? "1px solid rgba(255,255,255,0.05)"
                      : "none",
                    gap: "12px"
                  }}
                >
                  {/* Item image */}
                  <div style={{
                    width: "52px",
                    height: "52px",
                    borderRadius: "12px",
                    overflow: "hidden",
                    flexShrink: 0,
                    background: "#2a2a2a"
                  }}>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover"
                      }}
                    />
                  </div>

                  {/* Name + price */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "rgba(255,255,255,0.9)",
                      margin: "0 0 3px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {item.name}
                    </p>
                    <p style={{
                      fontSize: "12px",
                      color: "#ff6b00",
                      fontWeight: 700,
                      margin: 0
                    }}>
                      {(item.price * item.quantity).toLocaleString()} BIF
                    </p>
                  </div>

                  {/* Quantity controls */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0",
                    background: "#2a2a2a",
                    borderRadius: "12px",
                    overflow: "hidden",
                    flexShrink: 0
                  }}>
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      style={{
                        width: "34px",
                        height: "34px",
                        background: "transparent",
                        border: "none",
                        color: "rgba(255,255,255,0.6)",
                        fontSize: "18px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 300
                      }}
                    >
                      −
                    </button>
                    <span style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "white",
                      minWidth: "20px",
                      textAlign: "center"
                    }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => increaseQuantity(item.id)}
                      style={{
                        width: "34px",
                        height: "34px",
                        background: "#ff6b00",
                        border: "none",
                        color: "white",
                        fontSize: "18px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 300
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div style={{
              background: "#1a1a1a",
              borderRadius: "20px",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.06)",
              marginBottom: "12px"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom: "1px solid rgba(255,255,255,0.05)"
              }}>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>Items</span>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>{totalItems}</span>
              </div>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom: "1px solid rgba(255,255,255,0.05)"
              }}>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>Subtotal</span>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>
                  {totalPrice.toLocaleString()} BIF
                </span>
              </div>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 16px",
                background: "rgba(255,107,0,0.06)"
              }}>
                <span style={{ fontSize: "15px", fontWeight: 700, color: "white" }}>Total</span>
                <span style={{ fontSize: "17px", fontWeight: 800, color: "#ff6b00" }}>
                  {totalPrice.toLocaleString()} BIF
                </span>
              </div>
            </div>

            {/* Confirm Button */}
            <button
              onClick={handleConfirmOrder}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
                color: "white",
                fontWeight: 800,
                fontSize: "15px",
                border: "none",
                cursor: "pointer",
                marginBottom: "10px",
                boxShadow: "0 4px 20px rgba(255,107,0,0.3)",
                letterSpacing: "0.3px"
              }}
            >
              Confirm Order →
            </button>

            {/* Back Button */}
            <button
              onClick={() => navigate("/menu")}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "16px",
                background: "#1a1a1a",
                color: "rgba(255,255,255,0.4)",
                fontWeight: 500,
                fontSize: "13px",
                border: "1px solid rgba(255,255,255,0.06)",
                cursor: "pointer"
              }}
            >
              ← Back to Menu
            </button>

          </>
        )}
      </div>
    </div>
  )
}

export default CartPage