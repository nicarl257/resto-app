import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const MENU_CATEGORIES = [
  {
    id: 1,
    name: "Drinks",
    emoji: "🥤",
    items: [
      { id: 1,  name: "Mango Lassi",    price: 3500,  image: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=400&q=80",  ingredients: ["Mango", "Yogurt", "Milk", "Sugar", "Cardamom"] },
      { id: 2,  name: "Fresh Lemonade", price: 2800,  image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80",  ingredients: ["Lemon", "Water", "Sugar", "Mint", "Ice"] },
      { id: 3,  name: "Passion Juice",  price: 3000,  image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80",  ingredients: ["Passion Fruit", "Water", "Sugar", "Ice"] },
      { id: 4,  name: "Iced Coffee",    price: 4000,  image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80",  ingredients: ["Espresso", "Milk", "Ice", "Sugar Syrup"] },
      { id: 5,  name: "Fanta",          price: 2000,  image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80",  ingredients: ["Carbonated Water", "Orange Flavor", "Sugar", "Citric Acid"] },
      { id: 6,  name: "Water",          price: 1000,  image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80",  ingredients: ["Water"] },
    ],
  },
  {
    id: 2,
    name: "Main Dishes",
    emoji: "🍽️",
    items: [
      { id: 7,  name: "Grilled Chicken", price: 12000, image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400&q=80", ingredients: ["Chicken", "Olive Oil", "Garlic", "Rosemary", "Lemon", "Salt", "Pepper"] },
      { id: 8,  name: "Beef Brochette",  price: 15000, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80", ingredients: ["Beef", "Onion", "Bell Pepper", "Olive Oil", "Spices", "Salt"] },
      { id: 9,  name: "Tilapia Fish",    price: 13000, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80", ingredients: ["Tilapia", "Lemon", "Garlic", "Butter", "Herbs", "Salt", "Pepper"] },
      { id: 10, name: "Rice & Beans",    price: 7000,  image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80", ingredients: ["Rice", "Beans", "Onion", "Tomato", "Oil", "Salt", "Spices"] },
      { id: 11, name: "Beef Steak",      price: 15000, image: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=400&q=80", ingredients: ["Beef", "Butter", "Garlic", "Thyme", "Salt", "Pepper"] },
    ],
  },
  {
    id: 3,
    name: "Snacks",
    emoji: "🍟",
    items: [
      { id: 12, name: "Samosas (3 pcs)", price: 3500, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80", ingredients: ["Pastry", "Potato", "Peas", "Onion", "Spices", "Oil"] },
      { id: 13, name: "Chips Masala",    price: 4000, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=80", ingredients: ["Potato", "Oil", "Masala Spice", "Salt", "Chili"] },
      { id: 14, name: "Spring Rolls",    price: 5000, image: "https://images.unsplash.com/photo-1548625149-720634aa3de1?w=400&q=80", ingredients: ["Pastry", "Cabbage", "Carrot", "Noodles", "Soy Sauce", "Oil"] },
      { id: 15, name: "Fries",           price: 5000, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=80", ingredients: ["Potato", "Oil", "Salt"] },
      { id: 16, name: "Chicken Wings",   price: 7000, image: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=400&q=80", ingredients: ["Chicken Wings", "Hot Sauce", "Butter", "Garlic", "Salt", "Pepper"] },
    ],
  },
  {
    id: 4,
    name: "Desserts",
    emoji: "🍮",
    items: [
      { id: 17, name: "Mango Sorbet",   price: 4500, image: "https://images.unsplash.com/photo-1488900128323-21503983a07e?w=400&q=80", ingredients: ["Mango", "Sugar", "Lemon Juice", "Water"] },
      { id: 18, name: "Chocolate Cake", price: 5500, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80", ingredients: ["Flour", "Cocoa", "Sugar", "Eggs", "Butter", "Milk", "Vanilla"] },
      { id: 19, name: "Fruit Salad",    price: 3800, image: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&q=80", ingredients: ["Mango", "Pineapple", "Watermelon", "Banana", "Orange", "Mint"] },
      { id: 20, name: "Ice Cream",      price: 4000, image: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400&q=80", ingredients: ["Cream", "Sugar", "Milk", "Vanilla", "Eggs"] },
      { id: 21, name: "Cake",           price: 6000, image: "https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=400&q=80", ingredients: ["Flour", "Sugar", "Eggs", "Butter", "Milk", "Baking Powder"] },
    ],
  },
]

// ── Item Modal ────────────────────────────────────────────────────────────────
function ItemModal({ item, onClose, onAddToCart, existingNote, existingRemoved }) {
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
        background: "#1a1a1a",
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
            background: "linear-gradient(to top, rgba(26,26,26,1) 0%, transparent 60%)"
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
              borderTop: "none",
              borderRight: "none",
              borderBottom: "none",
              borderLeft: "none",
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
            <h2 style={{ fontSize: "22px", fontWeight: 800, color: "white", margin: "0 0 4px" }}>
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
            color: "rgba(255,255,255,0.3)",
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
                    background: removed ? "rgba(239,68,68,0.12)" : "rgba(255,255,255,0.08)",
                    color: removed ? "#ef4444" : "rgba(255,255,255,0.7)",
                    borderTop: removed ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(255,255,255,0.08)",
                    borderRight: removed ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(255,255,255,0.08)",
                    borderBottom: removed ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(255,255,255,0.08)",
                    borderLeft: removed ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(255,255,255,0.08)",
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
            color: "rgba(255,255,255,0.3)",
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
              background: "rgba(255,255,255,0.05)",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              borderRight: "1px solid rgba(255,255,255,0.08)",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              borderLeft: "1px solid rgba(255,255,255,0.08)",
              color: "white",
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
              borderTop: "1px solid rgba(239,68,68,0.15)",
              borderRight: "1px solid rgba(239,68,68,0.15)",
              borderBottom: "1px solid rgba(239,68,68,0.15)",
              borderLeft: "1px solid rgba(239,68,68,0.15)",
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
              borderTop: "none",
              borderRight: "none",
              borderBottom: "none",
              borderLeft: "none",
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

  return (
    <>
      <div style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: "#0f0f0f",
        fontFamily: "system-ui, sans-serif",
        color: "white",
        overflow: "hidden"
      }}>

        {/* ── Top Bar ── */}
        <div style={{
          flexShrink: 0,
          padding: "14px 16px 12px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div>
            <h1 style={{ fontSize: "18px", fontWeight: 800, margin: 0, color: "white" }}>
              HEISS <span style={{ color: "#ff6b00" }}>Menu</span>
            </h1>
            {tableNumber && (
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", margin: "2px 0 0" }}>
                📍 Table {tableNumber}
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
                  background: "rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.5)",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  borderRight: "1px solid rgba(255,255,255,0.08)",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  borderLeft: "1px solid rgba(255,255,255,0.08)",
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
                  borderTop: "none",
                  borderRight: "none",
                  borderBottom: "none",
                  borderLeft: "none",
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
            background: "rgba(255,107,0,0.06)",
            borderBottom: "1px solid rgba(255,107,0,0.12)"
          }}>
            <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", margin: "0 0 8px" }}>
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
                  background: "rgba(255,255,255,0.06)",
                  borderTop: "1px solid rgba(255,255,255,0.1)",
                  borderRight: "1px solid rgba(255,255,255,0.1)",
                  borderBottom: "1px solid rgba(255,255,255,0.1)",
                  borderLeft: "1px solid rgba(255,255,255,0.1)",
                  color: "white",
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
                  borderTop: "none",
                  borderRight: "none",
                  borderBottom: "none",
                  borderLeft: "none",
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
            background: "#141414",
            borderRight: "1px solid rgba(255,255,255,0.06)",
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
                    borderTop: "none",
                    borderRight: "none",
                    borderBottom: "none",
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
                    color: active ? "#ff6b00" : "rgba(255,255,255,0.3)",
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
              <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0 }}>
                {selectedCategory}
              </h2>
              <span style={{
                fontSize: "10px",
                color: "rgba(255,255,255,0.25)",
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
                      background: "#1a1a1a",
                      borderRadius: "16px",
                      overflow: "hidden",
                      borderTop: inCart > 0 ? "1px solid rgba(255,107,0,0.4)" : "1px solid rgba(255,255,255,0.05)",
                      borderRight: inCart > 0 ? "1px solid rgba(255,107,0,0.4)" : "1px solid rgba(255,255,255,0.05)",
                      borderBottom: inCart > 0 ? "1px solid rgba(255,107,0,0.4)" : "1px solid rgba(255,255,255,0.05)",
                      borderLeft: inCart > 0 ? "1px solid rgba(255,107,0,0.4)" : "1px solid rgba(255,255,255,0.05)",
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

                      {/* Gradient */}
                      <div style={{
                        position: "absolute",
                        inset: 0,
                        background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 55%)"
                      }} />

                      {/* Price */}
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

                      {/* Add button */}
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
                          borderTop: "none",
                          borderRight: "none",
                          borderBottom: "none",
                          borderLeft: "none",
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
                          <span style={{ fontSize: "20px", fontWeight: 300, lineHeight: 1 }}>
                            +
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Name */}
                    <div style={{ padding: "8px 10px 10px" }}>
                      <p style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "rgba(255,255,255,0.85)",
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