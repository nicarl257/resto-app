import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTheme } from "../context/ThemeContext"
import GuestAuthSheet from "../components/GuestAuthSheet"

function CartPage({ cart, setCart }) {
  const navigate = useNavigate()
  const { isLight } = useTheme()
  const [showAuthSheet, setShowAuthSheet] = useState(false)

  // ── Theme tokens ──
  const pageBg         = isLight ? "#f7f4ef" : "#0f0f0f"
  const cardBg         = isLight ? "#fffaf2" : "#1a1a1a"
  const cardBorder     = isLight ? "rgba(31,41,55,0.08)" : "rgba(255,255,255,0.06)"
  const itemDivider    = isLight ? "rgba(31,41,55,0.06)" : "rgba(255,255,255,0.05)"
  const itemNameColor  = isLight ? "rgba(31,41,55,0.9)" : "rgba(255,255,255,0.9)"
  const imgBg          = isLight ? "#f0ece4" : "#2a2a2a"
  const qtyBg          = isLight ? "#f0ece4" : "#2a2a2a"
  const qtyColor       = isLight ? "rgba(31,41,55,0.6)" : "rgba(255,255,255,0.6)"
  const qtyNumColor    = isLight ? "#1f2937" : "white"
  const labelColor     = isLight ? "rgba(31,41,55,0.4)" : "rgba(255,255,255,0.4)"
  const totalRowBg     = isLight ? "rgba(255,107,0,0.06)" : "rgba(255,107,0,0.06)"
  const totalLabel     = isLight ? "#1f2937" : "white"
  const backBtnBg      = isLight ? "#f0ece4" : "#1a1a1a"
  const backBtnColor   = isLight ? "rgba(31,41,55,0.4)" : "rgba(255,255,255,0.4)"
  const backBtnBorder  = isLight ? "rgba(31,41,55,0.08)" : "rgba(255,255,255,0.06)"
  const emptyTextColor = isLight ? "rgba(31,41,55,0.4)" : "rgba(255,255,255,0.4)"
  const noteColor      = isLight ? "rgba(31,41,55,0.35)" : "rgba(255,255,255,0.25)"

  const tableNumber = localStorage.getItem("tableNumber")

  // ── Check if user is authenticated (real or guest) ──
  const isAuthenticated = () => {
    const token = localStorage.getItem("token")
    const guestToken = localStorage.getItem("guestToken")
    return !!(token || guestToken)
  }

  // ── Get current auth token (real user takes priority) ──
  const getAuthToken = () => {
    return localStorage.getItem("token") || localStorage.getItem("guestToken")
  }

  // ── Get current user (real or guest) ──
  const getCurrentUser = () => {
    const user = localStorage.getItem("user")
    const guestUser = localStorage.getItem("guestUser")
    if (user) return JSON.parse(user)
    if (guestUser) return JSON.parse(guestUser)
    return null
  }

  const handleConfirmOrder = async () => {
    // Block if not authenticated at all
    if (!isAuthenticated()) {
      setShowAuthSheet(true)
      return
    }
    await submitOrder()
  }

  // Called directly after guest auth succeeds too
  const submitOrder = async () => {
    const token = getAuthToken()
    const user = getCurrentUser()

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          tableNumber,
          userId: user?._id || user?.id || null,
          isGuest: !!localStorage.getItem("guestToken"),
          cart: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            removedIngredients: item.removedIngredients || [],
            note: item.note || ""
          }))
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || "Failed to place order")
        return
      }

      localStorage.setItem("orderId", data._id)
      setCart([])
      localStorage.removeItem("cart")
      navigate(`/track/${data._id}`)

    } catch (err) {
      console.error(err)
      alert("Failed to connect to server")
    }
  }

  // ── Called by GuestAuthSheet when guest session is created ──
  const handleGuestSuccess = async (token, user) => {
    setShowAuthSheet(false)
    // Small delay so state updates settle
    await new Promise(r => setTimeout(r, 100))
    await submitOrder()
  }

  const increaseQuantity = (id) => {
    setCart(prev =>
      prev.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
    )
  }

  const decreaseQuantity = (id) => {
    setCart(prev =>
      prev
        .map(item => item.id === id ? { ...item, quantity: item.quantity - 1 } : item)
        .filter(item => item.quantity > 0)
    )
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <>
      <div style={{
        minHeight: "100vh",
        background: pageBg,
        fontFamily: "system-ui, sans-serif",
        color: isLight ? "#1f2937" : "white",
        paddingBottom: "100px",
        transition: "background 0.2s"
      }}>

        {/* ── Header ── */}
        <div style={{
          background: "linear-gradient(135deg, #ff6b00, #ff9a3c)",
          padding: "48px 20px 24px",
          position: "relative",
          overflow: "hidden"
        }}>
          <div style={{
            position: "absolute", top: "-20px", right: "-20px",
            width: "120px", height: "120px", borderRadius: "50%",
            background: "rgba(255,255,255,0.1)"
          }} />
          <div style={{
            position: "absolute", bottom: "-30px", left: "20px",
            width: "80px", height: "80px", borderRadius: "50%",
            background: "rgba(255,255,255,0.08)"
          }} />
          <div style={{ position: "relative" }}>
            <h1 style={{ fontSize: "28px", fontWeight: 800, margin: "0 0 4px", color: "white" }}>
              Your Order
            </h1>
            {tableNumber && (
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", margin: 0 }}>
                📍 Table {tableNumber}
              </p>
            )}
          </div>
        </div>

        <div style={{ padding: "16px" }}>

          {/* ── Empty State ── */}
          {cart.length === 0 ? (
            <div style={{
              background: cardBg,
              borderRadius: "20px",
              padding: "48px 24px",
              textAlign: "center",
              border: `1px solid ${cardBorder}`
            }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>🛒</div>
              <p style={{ color: emptyTextColor, fontSize: "14px", margin: "0 0 16px" }}>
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

              {/* ── Cart Items ── */}
              <div style={{
                background: cardBg,
                borderRadius: "20px",
                overflow: "hidden",
                border: `1px solid ${cardBorder}`,
                marginBottom: "12px"
              }}>
                {cart.map((item, index) => (
                  <div key={item.id}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "14px 16px",
                      gap: "12px"
                    }}>
                      {/* Image */}
                      <div style={{
                        width: "52px", height: "52px",
                        borderRadius: "12px",
                        overflow: "hidden",
                        flexShrink: 0,
                        background: imgBg
                      }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </div>

                      {/* Name + price + removed ingredients */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          fontSize: "13px",
                          fontWeight: 600,
                          color: itemNameColor,
                          margin: "0 0 2px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}>
                          {item.name}
                        </p>

                        {/* Removed ingredients tag */}
                        {item.removedIngredients?.length > 0 && (
                          <p style={{
                            fontSize: "10px",
                            color: "#ef4444",
                            margin: "0 0 2px",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}>
                            No: {item.removedIngredients.join(", ")}
                          </p>
                        )}

                        {/* Special note tag */}
                        {item.note && (
                          <p style={{
                            fontSize: "10px",
                            color: noteColor,
                            margin: "0 0 2px",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}>
                            📝 {item.note}
                          </p>
                        )}

                        <p style={{ fontSize: "12px", color: "#ff6b00", fontWeight: 700, margin: 0 }}>
                          {(item.price * item.quantity).toLocaleString()} BIF
                        </p>
                      </div>

                      {/* Quantity controls */}
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        background: qtyBg,
                        borderRadius: "12px",
                        overflow: "hidden",
                        flexShrink: 0
                      }}>
                        <button
                          onClick={() => decreaseQuantity(item.id)}
                          style={{
                            width: "34px", height: "34px",
                            background: "transparent",
                            border: "none",
                            color: qtyColor,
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
                          color: qtyNumColor,
                          minWidth: "20px",
                          textAlign: "center"
                        }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => increaseQuantity(item.id)}
                          style={{
                            width: "34px", height: "34px",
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

                    {/* Divider between items */}
                    {index !== cart.length - 1 && (
                      <div style={{ height: "1px", background: itemDivider, margin: "0 16px" }} />
                    )}
                  </div>
                ))}
              </div>

              {/* ── Summary ── */}
              <div style={{
                background: cardBg,
                borderRadius: "20px",
                overflow: "hidden",
                border: `1px solid ${cardBorder}`,
                marginBottom: "12px"
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  borderBottom: `1px solid ${itemDivider}`
                }}>
                  <span style={{ fontSize: "13px", color: labelColor }}>Items</span>
                  <span style={{ fontSize: "13px", color: labelColor }}>{totalItems}</span>
                </div>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  borderBottom: `1px solid ${itemDivider}`
                }}>
                  <span style={{ fontSize: "13px", color: labelColor }}>Subtotal</span>
                  <span style={{ fontSize: "13px", color: labelColor }}>
                    {totalPrice.toLocaleString()} BIF
                  </span>
                </div>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 16px",
                  background: totalRowBg
                }}>
                  <span style={{ fontSize: "15px", fontWeight: 700, color: totalLabel }}>Total</span>
                  <span style={{ fontSize: "17px", fontWeight: 800, color: "#ff6b00" }}>
                    {totalPrice.toLocaleString()} BIF
                  </span>
                </div>
              </div>

              {/* ── Guest session notice ── */}
              {localStorage.getItem("guestToken") && !localStorage.getItem("token") && (
                <div style={{
                  background: "rgba(255,107,0,0.06)",
                  border: "1px solid rgba(255,107,0,0.15)",
                  borderRadius: "14px",
                  padding: "10px 14px",
                  marginBottom: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px"
                }}>
                  <p style={{ fontSize: "12px", color: "#ff6b00", margin: 0 }}>
                    👤 Ordering as guest
                  </p>
                  <span
                    onClick={() => navigate("/signup")}
                    style={{ fontSize: "11px", color: "#ff6b00", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
                  >
                    Create account
                  </span>
                </div>
              )}

              {/* ── Confirm Button ── */}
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

              {/* ── Back Button ── */}
              <button
                onClick={() => navigate("/menu")}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: "16px",
                  background: backBtnBg,
                  color: backBtnColor,
                  fontWeight: 500,
                  fontSize: "13px",
                  border: `1px solid ${backBtnBorder}`,
                  cursor: "pointer"
                }}
              >
                ← Back to Menu
              </button>

            </>
          )}
        </div>
      </div>

      {/* ── Guest Auth Sheet ── */}
      {showAuthSheet && (
        <GuestAuthSheet
          onClose={() => setShowAuthSheet(false)}
          onGuestSuccess={handleGuestSuccess}
        />
      )}
    </>
  )
}

export default CartPage