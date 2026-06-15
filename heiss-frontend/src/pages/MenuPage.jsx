import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const MENU_CATEGORIES = [
  {
    id: 1,
    name: "Drinks",
    emoji: "🥤",
    items: [
      { id: 1,  name: "Mango Lassi",    price: 3500,  image:"/images/mango_lassi.jpg",  ingredients: ["Mango", "Yogurt", "Milk", "Sugar", "Cardamom"] },
      { id: 2,  name: "Fresh Lemonade", price: 2800,  image: "/images/fresh_lemonade.jpg",  ingredients: ["Lemon", "Water", "Sugar", "Mint", "Ice"] },
      { id: 3,  name: "Passion Juice",  price: 3000,  image: "/images/passion_juice.jpg",  ingredients: ["Passion Fruit", "Water", "Sugar", "Ice"] },
      { id: 4,  name: "Iced Coffee",    price: 4000,  image: "/images/iced_coffee.jpg",  ingredients: ["Espresso", "Milk", "Ice", "Sugar Syrup"] },
      { id: 5,  name: "Fanta",          price: 2000,  image: "/images/fanta.jpg",  ingredients: ["Carbonated Water", "Orange Flavor", "Sugar", "Citric Acid"] },
      { id: 6,  name: "Water",          price: 1000,  image: "/images/water.jpg",  ingredients: ["Water"] },
    ],
  },
  {
    id: 2,
    name: "Main Dishes",
    emoji: "🍽️",
    items: [
      { id: 7,  name: "Grilled Chicken", price: 12000, image: "/images/chicken.jpg", ingredients: ["Chicken", "Olive Oil", "Garlic", "Rosemary", "Lemon", "Salt", "Pepper"] },
      { id: 8,  name: "Beef Brochette",  price: 15000, image: "/images/beef_brochette.jpg", ingredients: ["Beef", "Onion", "Bell Pepper", "Olive Oil", "Spices", "Salt"] },
      { id: 9,  name: "Tilapia Fish",    price: 13000, image: "/images/tilapia_fish.jpg", ingredients: ["Tilapia", "Lemon", "Garlic", "Butter", "Herbs", "Salt", "Pepper"] },
      { id: 10, name: "Pilau",    price: 7000,  image: "/images/pilau.jpg", ingredients: ["Rice", "Meat", "Onion", "Tomato", "Oil", "Salt", "Spices"] },
      { id: 11, name: "Beef Steak",      price: 15000, image: "/images/beef.jpg", ingredients: ["Beef", "Butter", "Garlic", "Thyme", "Salt", "Pepper"] },
    ],
  },
  {
    id: 3,
    name: "Snacks",
    emoji: "🍟",
    items: [
      { id: 12, name: "Samosas (3 pcs)", price: 3500, image: "/images/samosas.jpg", ingredients: ["Pastry", "Potato", "Peas", "Onion", "Spices", "Oil"] },
      { id: 13, name: "Chips Masala",    price: 4000, image: "/images/chips_masala.jpg", ingredients: ["Potato", "Oil", "Masala Spice", "Salt", "Chili"] },
      { id: 14, name: "Shawarma",    price: 5000, image: "/images/shawarma.jpg", ingredients: ["Pastry", "Cabbage", "Carrot", "Noodles", "Soy Sauce", "Oil"] },
      { id: 15, name: "Fries",           price: 5000, image: "/images/fries.jpg", ingredients: ["Potato", "Oil", "Salt"] },
      { id: 16, name: "Chicken Wings",   price: 7000, image: "/images/wings.jpg", ingredients: ["Chicken Wings", "Hot Sauce", "Butter", "Garlic", "Salt", "Pepper"] },
    ],
  },
  {
    id: 4,
    name: "Desserts",
    emoji: "🍮",
    items: [
      { id: 17, name: "Mango Sorbet",   price: 4500, image: "/images/mango_sorbet.jpg", ingredients: ["Mango", "Sugar", "Lemon Juice", "Water"] },
      { id: 18, name: "Chocolate Cake", price: 5500, image: "/images/chocolate_cake.jpg", ingredients: ["Flour", "Cocoa", "Sugar", "Eggs", "Butter", "Milk", "Vanilla"] },
      { id: 19, name: "Fruit Salad",    price: 3800, image: "/images/fruit_salad.jpg", ingredients: ["Mango", "Pineapple", "Watermelon", "Banana", "Orange", "Mint"] },
      { id: 20, name: "Ice Cream",      price: 4000, image: "/images/ice_cream.jpg", ingredients: ["Cream", "Sugar", "Milk", "Vanilla", "Eggs"] },
      { id: 21, name: "Cake",           price: 6000, image: "/images/cake.jpg", ingredients: ["Flour", "Sugar", "Eggs", "Butter", "Milk", "Baking Powder"] },
    ],
  },
]

// ── Item Modal ────────────────────────────────────────────────────────────────
function ItemModal({ item, onClose, onAddToCart, existingNote, existingRemoved }) {
  const { isLight } = useTheme()
  const [removedIngredients, setRemovedIngredients] = useState(existingRemoved || [])
  const [note, setNote] = useState(existingNote || "")

  const toggleIngredient = (ing) => {
    setRemovedIngredients(prev =>
      prev.includes(ing) ? prev.filter(i => i !== ing) : [...prev, ing]
    )
  }

  const handleAdd = () => {
    onAddToCart(item, removedIngredients, note)
    onClose()
  }

  const sheetBg     = isLight ? "#fffaf2" : "#1a1a1a"
  const labelColor  = isLight ? "rgba(31,41,55,0.45)" : "rgba(255,255,255,0.3)"
  const ingDefault  = isLight ? "rgba(31,41,55,0.07)" : "rgba(255,255,255,0.08)"
  const ingDefaultColor = isLight ? "rgba(31,41,55,0.7)" : "rgba(255,255,255,0.7)"
  const ingDefaultBorder = isLight ? "1px solid rgba(31,41,55,0.12)" : "1px solid rgba(255,255,255,0.08)"
  const textareaBg  = isLight ? "rgba(31,41,55,0.05)" : "rgba(255,255,255,0.05)"
  const textareaColor = isLight ? "#1f2937" : "white"
  const textareaBorder = isLight ? "1px solid rgba(31,41,55,0.12)" : "1px solid rgba(255,255,255,0.08)"

  // gradient overlay at bottom of image adapts to modal bg
  const imgGradient = isLight
    ? `linear-gradient(to top, ${sheetBg} 0%, transparent 60%)`
    : `linear-gradient(to top, rgba(26,26,26,1) 0%, transparent 60%)`

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.75)",
          zIndex: 100,
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)"
        }}
      />

      {/* Sheet */}
      <div style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 101,
        background: sheetBg,
        borderRadius: "24px 24px 0 0",
        maxHeight: "85vh",
        overflowY: "auto",
        fontFamily: "system-ui, sans-serif"
      }}>

        {/* Image */}
        <div style={{ position: "relative", width: "100%", aspectRatio: "16/9" }}>
          <img
            src={item.image}
            alt={item.name}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          <div style={{
            position: "absolute",
            inset: 0,
            background: imgGradient
          }} />

          {/* Close */}
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: "12px",
              right: "12px",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              background: "rgba(0,0,0,0.5)",
              border: "none",
              color: "white",
              fontSize: "14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            ✕
          </button>

          {/* Name + price */}
          <div style={{ position: "absolute", bottom: "16px", left: "16px", right: "16px" }}>
            <h2 style={{ fontSize: "22px", fontWeight: 800, color: isLight ? "#1f2937" : "white", margin: "0 0 4px" }}>
              {item.name}
            </h2>
            <p style={{ fontSize: "16px", fontWeight: 700, color: "#ff6b00", margin: 0 }}>
              {item.price.toLocaleString()} BIF
            </p>
          </div>
        </div>

        <div style={{ padding: "20px" }}>

          {/* Ingredients label */}
          <p style={{
            fontSize: "10px",
            color: labelColor,
            textTransform: "uppercase",
            letterSpacing: "1.5px",
            fontWeight: 600,
            margin: "0 0 12px"
          }}>
            Ingredients — tap to remove
          </p>

          {/* Ingredient pills */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "20px" }}>
            {item.ingredients?.map(ing => {
              const removed = removedIngredients.includes(ing)
              return (
                <button
                  key={ing}
                  onClick={() => toggleIngredient(ing)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    background: removed ? "rgba(239,68,68,0.12)" : ingDefault,
                    color: removed ? "#ef4444" : ingDefaultColor,
                    border: removed ? "1px solid rgba(239,68,68,0.3)" : ingDefaultBorder,
                    textDecoration: removed ? "line-through" : "none"
                  }}
                >
                  {removed ? "✕ " : ""}{ing}
                </button>
              )
            })}
          </div>

          {/* Note label */}
          <p style={{
            fontSize: "10px",
            color: labelColor,
            textTransform: "uppercase",
            letterSpacing: "1.5px",
            fontWeight: 600,
            margin: "0 0 8px"
          }}>
            Special Note
          </p>

          {/* Note input */}
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="e.g. Extra spicy, no salt, allergy to nuts..."
            rows={3}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "14px",
              background: textareaBg,
              border: textareaBorder,
              color: textareaColor,
              fontSize: "13px",
              outline: "none",
              resize: "none",
              fontFamily: "system-ui, sans-serif",
              marginBottom: "20px",
              boxSizing: "border-box"
            }}
          />

          {/* Removed summary */}
          {removedIngredients.length > 0 && (
            <div style={{
              background: "rgba(239,68,68,0.06)",
              border: "1px solid rgba(239,68,68,0.15)",
              borderRadius: "12px",
              padding: "10px 14px",
              marginBottom: "16px"
            }}>
              <p style={{ fontSize: "11px", color: "#ef4444", margin: 0 }}>
                Removing: {removedIngredients.join(", ")}
              </p>
            </div>
          )}

          {/* Add button */}
          <button
            onClick={handleAdd}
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
              boxShadow: "0 4px 20px rgba(255,107,0,0.3)",
              marginBottom: "8px"
            }}
          >
            Add to Order →
          </button>

        </div>
      </div>
    </>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
function MenuPage({ cart, setCart }) {
  const { isLight } = useTheme()
  const [tableNumber, setTableNumber] = useState(null)
  const [manualTable, setManualTable] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Drinks")
  const [selectedItem, setSelectedItem] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const contentRef = useRef(null)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const table = params.get("table") || localStorage.getItem("tableNumber")
    if (table) {
      setTableNumber(table)
      localStorage.setItem("tableNumber", table)
    }
  }, [location.search])

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0
  }, [selectedCategory])

  const handleManualTableSubmit = () => {
    if (!manualTable.trim()) return
    setTableNumber(manualTable)
    localStorage.setItem("tableNumber", manualTable)
    setManualTable("")
  }

  const addToCart = (item, removedIngredients = [], note = "") => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i =>
          i.id === item.id
            ? { ...i, quantity: i.quantity + 1, removedIngredients, note }
            : i
        )
      }
      return [...prev, { ...item, quantity: 1, removedIngredients, note }]
    })
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0)
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const currentItems = MENU_CATEGORIES.find(c => c.name === selectedCategory)?.items || []

  // ── Theme-aware tokens ──
  const pageBg      = isLight ? "#f7f4ef" : "#0f0f0f"
  const topBarBg    = isLight ? "#fffaf2" : "#0f0f0f"
  const topBarBorder = isLight ? "1px solid rgba(31,41,55,0.08)" : "1px solid rgba(255,255,255,0.06)"
  const sidebarBg   = isLight ? "#f0ece4" : "#141414"
  const sidebarBorder = isLight ? "1px solid rgba(31,41,55,0.08)" : "1px solid rgba(255,255,255,0.06)"
  const titleColor  = isLight ? "#1f2937" : "white"
  const mutedColor  = isLight ? "rgba(31,41,55,0.45)" : "rgba(255,255,255,0.35)"
  const catLabelInactive = isLight ? "rgba(31,41,55,0.4)" : "rgba(255,255,255,0.3)"
  const cardBg      = isLight ? "#fffaf2" : "#1a1a1a"
  const cardBorderDefault = isLight ? "1px solid rgba(31,41,55,0.08)" : "1px solid rgba(255,255,255,0.05)"
  const itemNameColor = isLight ? "rgba(31,41,55,0.9)" : "rgba(255,255,255,0.85)"
  const countColor  = isLight ? "rgba(31,41,55,0.3)" : "rgba(255,255,255,0.25)"
  const changeBtnBg = isLight ? "rgba(31,41,55,0.06)" : "rgba(255,255,255,0.06)"
  const changeBtnColor = isLight ? "rgba(31,41,55,0.5)" : "rgba(255,255,255,0.5)"
  const changeBtnBorder = isLight ? "1px solid rgba(31,41,55,0.1)" : "1px solid rgba(255,255,255,0.08)"
  const tableBannerBg = isLight ? "rgba(255,107,0,0.06)" : "rgba(255,107,0,0.06)"
  const tableBannerBorder = isLight ? "1px solid rgba(255,107,0,0.15)" : "1px solid rgba(255,107,0,0.12)"
  const tableInputBg = isLight ? "rgba(31,41,55,0.05)" : "rgba(255,255,255,0.06)"
  const tableInputBorder = isLight ? "1px solid rgba(31,41,55,0.12)" : "1px solid rgba(255,255,255,0.1)"
  const tableInputColor = isLight ? "#1f2937" : "white"

  return (
    <>
      <div style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: pageBg,
        fontFamily: "system-ui, sans-serif",
        color: titleColor,
        overflow: "hidden"
      }}>

        {/* ── Top Bar ── */}
        <div style={{
          flexShrink: 0,
          padding: "14px 16px 12px",
          background: topBarBg,
          borderBottom: topBarBorder,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div>
            {/* FIX: was color:"black" — now uses titleColor so it's visible in both modes */}
            <h1 style={{ fontSize: "18px", fontWeight: 800, margin: 0, color: titleColor }}>
              HEISS <span style={{ color: "#ff6b00" }}>Menu</span>
            </h1>
            {tableNumber && (
              <p style={{ fontSize: "11px", color: mutedColor, margin: "2px 0 0" }}>
                You are currently on Table {tableNumber}
              </p>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {tableNumber && (
              <button
                onClick={() => { localStorage.removeItem("tableNumber"); setTableNumber(null) }}
                style={{
                  padding: "6px 12px",
                  borderRadius: "10px",
                  fontSize: "11px",
                  fontWeight: 600,
                  background: changeBtnBg,
                  color: changeBtnColor,
                  border: changeBtnBorder,
                  cursor: "pointer"
                }}
              >
                Change Table
              </button>
            )}

            {cartCount > 0 && (
              <button
                onClick={() => navigate("/cart")}
                style={{
                  padding: "6px 14px",
                  borderRadius: "10px",
                  fontSize: "11px",
                  fontWeight: 700,
                  background: "#ff6b00",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                🛒 {cartCount} · {cartTotal.toLocaleString()} BIF
              </button>
            )}
          </div>
        </div>

        {/* ── Table Input ── */}
        {!tableNumber && (
          <div style={{
            flexShrink: 0,
            padding: "12px 16px",
            background: tableBannerBg,
            borderBottom: tableBannerBorder
          }}>
            <p style={{ fontSize: "12px", color: mutedColor, margin: "0 0 8px" }}>
              Enter your table number to order
            </p>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="number"
                value={manualTable}
                onChange={e => setManualTable(e.target.value)}
                placeholder="Table number"
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  borderRadius: "12px",
                  background: tableInputBg,
                  border: tableInputBorder,
                  color: tableInputColor,
                  fontSize: "13px",
                  outline: "none"
                }}
              />
              <button
                onClick={handleManualTableSubmit}
                style={{
                  padding: "10px 18px",
                  borderRadius: "12px",
                  background: "#ff6b00",
                  color: "white",
                  fontWeight: 700,
                  fontSize: "13px",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        )}

        {/* ── Body ── */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

          {/* ── Sidebar ── */}
          <div style={{
            width: "72px",
            flexShrink: 0,
            background: sidebarBg,
            borderRight: sidebarBorder,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            paddingTop: "8px",
            paddingBottom: "8px",
            gap: "4px"
          }}>
            {MENU_CATEGORIES.map(cat => {
              const active = selectedCategory === cat.name
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "4px",
                    padding: "12px 4px",
                    background: active ? "rgba(255,107,0,0.12)" : "transparent",
                    border: "none",
                    borderLeft: active ? "3px solid #ff6b00" : "3px solid transparent",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    width: "100%"
                  }}
                >
                  <span style={{ fontSize: "20px", lineHeight: 1 }}>{cat.emoji}</span>
                  <span style={{
                    fontSize: "9px",
                    fontWeight: 600,
                    color: active ? "#ff6b00" : catLabelInactive,
                    textAlign: "center",
                    lineHeight: "1.2"
                  }}>
                    {cat.name}
                  </span>
                </button>
              )
            })}
          </div>

          {/* ── Menu Content ── */}
          <div
            ref={contentRef}
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "12px",
              paddingBottom: "100px"
            }}
          >
            {/* Category Header */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "12px"
            }}>
              <span style={{ fontSize: "18px" }}>
                {MENU_CATEGORIES.find(c => c.name === selectedCategory)?.emoji}
              </span>
              <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0, color: titleColor }}>
                {selectedCategory}
              </h2>
              <span style={{
                fontSize: "10px",
                color: countColor,
                marginLeft: "auto"
              }}>
                {currentItems.length} items
              </span>
            </div>

            {/* Grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "10px"
            }}>
              {currentItems.map(item => {
                const inCart = cart.find(c => c.id === item.id)?.quantity || 0
                const cartItem = cart.find(c => c.id === item.id)
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    style={{
                      background: cardBg,
                      borderRadius: "16px",
                      overflow: "hidden",
                      border: inCart > 0 ? "1px solid rgba(255,107,0,0.4)" : cardBorderDefault,
                      cursor: "pointer"
                    }}
                  >
                    {/* Image */}
                    <div style={{
                      position: "relative",
                      width: "100%",
                      aspectRatio: "4/3",
                      overflow: "hidden"
                    }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block"
                        }}
                        loading="lazy"
                      />

                      {/* Gradient overlay */}
                      <div style={{
                        position: "absolute",
                        inset: 0,
                        background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 55%)"
                      }} />

                      {/* Price — always on dark gradient so white is fine */}
                      <div style={{ position: "absolute", bottom: "8px", left: "10px" }}>
                        <p style={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "white",
                          margin: 0
                        }}>
                          {item.price.toLocaleString()}
                          <span style={{ fontSize: "9px", fontWeight: 400, marginLeft: "2px", opacity: 0.7 }}>
                            BIF
                          </span>
                        </p>
                      </div>

                      {/* Add / count button */}
                      <button
                        onClick={e => {
                          e.stopPropagation()
                          if (inCart > 0) {
                            addToCart(item, cartItem?.removedIngredients || [], cartItem?.note || "")
                          } else {
                            setSelectedItem(item)
                          }
                        }}
                        style={{
                          position: "absolute",
                          bottom: "6px",
                          right: "8px",
                          width: "30px",
                          height: "30px",
                          borderRadius: "50%",
                          background: inCart > 0 ? "#ff6b00" : "white",
                          color: inCart > 0 ? "white" : "#0f0f0f",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: 0,
                          boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
                          flexShrink: 0
                        }}
                      >
                        {inCart > 0 ? (
                          <span style={{ fontSize: "12px", fontWeight: 800, lineHeight: 1 }}>
                            {inCart}
                          </span>
                        ) : (
                          <span style={{ fontSize: "20px", fontWeight: 300, lineHeight: 1, transform: "translateY(-2px)" }}>
                            +
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Name row */}
                    <div style={{ padding: "8px 10px 10px" }}>
                      <p style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        color: itemNameColor,
                        margin: 0,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}>
                        {item.name}
                      </p>
                      {cartItem?.removedIngredients?.length > 0 && (
                        <p style={{
                          fontSize: "9px",
                          color: "#ef4444",
                          margin: "2px 0 0",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}>
                          No: {cartItem.removedIngredients.join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Item Modal ── */}
      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToCart={addToCart}
          existingNote={cart.find(c => c.id === selectedItem.id)?.note || ""}
          existingRemoved={cart.find(c => c.id === selectedItem.id)?.removedIngredients || []}
        />
      )}
    </>
  )
}

export default MenuPage