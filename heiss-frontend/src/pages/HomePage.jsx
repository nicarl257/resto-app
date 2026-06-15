import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTheme } from "../context/ThemeContext"
import { MENU_CATEGORIES } from "../data/menuData"
import { FaSearch, FaMapMarkerAlt, FaStar, FaClock, FaFire, FaUtensils, FaGlassCheers, FaCookie } from "react-icons/fa"

const CATEGORIES = [
  { id: "main",     label: "Main Dishes", icon: <FaUtensils /> },
  { id: "drinks",   label: "Drinks",      icon: <FaGlassCheers /> },
  { id: "snacks",   label: "Snacks",      icon: <FaCookie /> },
  { id: "trending", label: "Trending",    icon: <FaFire /> },
]

const TOP_ITEMS = [
  { id: 1, name: "Grilled Chicken",  rating: 4.8, time: "15 min", image: "/images/chicken.jpg" },
  { id: 2, name: "Beef Brochette",   rating: 4.6, time: "20 min", image: "/images/beef_brochette.jpg" },
  { id: 3, name: "Mango Lassi",      rating: 4.9, time: "5 min",  image: "/images/mango_lassi.jpg" },
  { id: 4, name: "Chocolate Cake",   rating: 4.7, time: "10 min", image: "/images/chocolate_cake.jpg" },
]

const SUGGESTED = [
  { id: 5, name: "Tilapia Fish",  rating: 4.5, time: "25 min", tag: "Popular",  image: "/images/tilapia_fish.jpg" },
  { id: 6, name: "Shawarma",      rating: 4.3, time: "12 min", tag: "New",      image: "/images/shawarma.jpg" },
  { id: 7, name: "Fruit Salad",   rating: 4.6, time: "8 min",  tag: "Healthy",  image: "/images/fruit_salad.jpg" },
  { id: 8, name: "Chips Masala",  rating: 4.4, time: "10 min", tag: "Trending", image: "/images/chips_masala.jpg" },
]

function HomePage() {
  const [search, setSearch] = useState("")
  const navigate = useNavigate()
  const { isLight } = useTheme()

  const allMenuItems = MENU_CATEGORIES.flatMap(category =>
    category.items.map(item => ({ ...item, category: category.name }))
  )

  const normalizedSearch = search.trim().toLowerCase()
  const searchResults = normalizedSearch
    ? allMenuItems.filter(item =>
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch) ||
        item.ingredients?.some(ing => ing.toLowerCase().includes(normalizedSearch))
      )
    : []

  // ── Resolve current session ──
  const user     = JSON.parse(localStorage.getItem("user")      || "null")
  const guestUser = JSON.parse(localStorage.getItem("guestUser") || "null")

  // Real user takes priority over guest
  const currentUser = user || guestUser
  const isGuest     = !user && !!guestUser

  const firstName = currentUser?.name?.split(" ")[0] || null

  // Days remaining for guest session
  const guestDaysLeft = () => {
    if (!guestUser?.expiresAt) return null
    const diff = new Date(guestUser.expiresAt) - new Date()
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
    return days > 0 ? days : 0
  }

  const timeOfDay = () => {
    const h = new Date().getHours()
    if (h < 12) return "morning"
    if (h < 17) return "afternoon"
    return "evening"
  }

  const handleSearch = () => {
    const query = search.trim()
    if (query) {
      navigate(`/menu?search=${encodeURIComponent(query)}`)
    } else {
      navigate("/menu")
    }
  }

  // ── Theme tokens ──
  const pageBg        = isLight ? "#f7f4ef" : "#0f0f0f"
  const textColor     = isLight ? "#1f2937" : "white"
  const searchBg      = isLight ? "#fffaf2" : "#1a1a1a"
  const searchBorder  = isLight ? "rgba(31,41,55,0.08)" : "rgba(255,255,255,0.08)"
  const searchIcon    = isLight ? "rgba(31,41,55,0.25)" : "rgba(255,255,255,0.2)"
  const searchInput   = isLight ? "#1f2937" : "white"
  const cardBg        = isLight ? "#fffaf2" : "#1a1a1a"
  const cardBorder    = isLight ? "rgba(31,41,55,0.06)" : "rgba(255,255,255,0.05)"
  const cardText      = isLight ? "#1f2937" : "white"
  const cardMuted     = isLight ? "rgba(31,41,55,0.45)" : "rgba(255,255,255,0.45)"
  const cardMuted2    = isLight ? "rgba(31,41,55,0.3)" : "rgba(255,255,255,0.35)"
  const sectionTitle  = isLight ? "#1f2937" : "white"
  const suggestBg     = isLight ? "#fffaf2" : "#1a1a1a"
  const suggestBorder = isLight ? "rgba(31,41,55,0.05)" : "rgba(255,255,255,0.04)"
  const suggestText   = isLight ? "#1f2937" : "white"

  return (
    <div style={{
      minHeight: "100vh",
      background: pageBg,
      fontFamily: "system-ui, sans-serif",
      color: textColor,
      paddingBottom: "100px",
      transition: "background 0.2s"
    }}>

      {/* ── Hero Section ── */}
      <div style={{ position: "relative", height: "260px", overflow: "hidden" }}>
        <img
          src="/images/homepage.jpg"
          alt="hero"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
        {/* Dark overlay — always dark so text is readable */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.75) 100%)"
        }} />

        {/* ── Top bar ── */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          padding: "48px 20px 0",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between"
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "5px", marginBottom: "2px" }}>
              <FaMapMarkerAlt style={{ color: "#ff6b00", fontSize: "11px" }} />
              <span style={{ color: "white", fontSize: "12px", fontWeight: 500 }}>
                HEISS Restaurant
              </span>
            </div>
            <p style={{ color: "rgb(255, 255, 255)", fontSize: "10px", margin: 0 }}>
              Locate your table &amp; order today
            </p>
          </div>

          {/* ── Avatar ── */}
          <div style={{ position: "relative" }}>
            <div
              onClick={() => navigate(isGuest ? "/signup" : "/account")}
              style={{
                width: "50px", height: "50px",
                borderRadius: "50%",
                overflow: "hidden",
                background: isGuest
                  ? "rgba(255,107,0,0.25)"
                  : "rgba(177,175,145,0.51)",
                border: isGuest
                  ? "3px solid rgba(255,107,0,0.6)"
                  : "3px solid rgba(255,255,255,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
              }}
            >
              {currentUser?.profilePicture ? (
                <img
                  src={currentUser.profilePicture}
                  alt={currentUser.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span style={{ fontSize: "22px", fontWeight: 800, color: isGuest ? "#ff6b00" : "white" }}>
                  {currentUser?.name?.[0]?.toUpperCase() || "?"}
                </span>
              )}
            </div>

            {/* Guest badge */}
            {isGuest && (
              <div style={{
                position: "absolute",
                bottom: "-2px", right: "-2px",
                background: "#ff6b00",
                borderRadius: "999px",
                padding: "1px 5px",
                fontSize: "8px",
                fontWeight: 800,
                color: "white",
                border: "2px solid rgba(0,0,0,0.4)",
                lineHeight: "14px",
                whiteSpace: "nowrap"
              }}>
                GUEST
              </div>
            )}
          </div>
        </div>

        {/* ── Hero text ── */}
        <div style={{ position: "absolute", bottom: "20px", left: "20px", right: "20px" }}>
          <p style={{ color: "rgb(255, 255, 255)", fontSize: "13px", margin: "0 0 4px" }}>
            Good {timeOfDay()}{firstName ? `, ${firstName}` : ""} 
          </p>
          <h1 style={{
            color: "white", fontSize: "24px", fontWeight: 800, margin: 0, lineHeight: 1.2
          }}>
            Delicious Food Is<br />Waiting For You
          </h1>
        </div>
      </div>

      {/* ── Guest session notice banner ── */}
      {isGuest && (
        <div style={{
          margin: "12px 16px 0",
          background: "rgba(255,107,0,0.07)",
          border: "1px solid rgba(255,107,0,0.18)",
          borderRadius: "14px",
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px"
        }}>
          <div>
            <p style={{ fontSize: "12px", fontWeight: 700, color: "#ff6b00", margin: "0 0 2px" }}>
              👤 Guest Session
            </p>
            <p style={{ fontSize: "11px", color: isLight ? "rgba(31,41,55,0.5)" : "rgba(255,255,255,0.4)", margin: 0 }}>
              {guestDaysLeft() !== null
                ? `Expires in ${guestDaysLeft()} day${guestDaysLeft() !== 1 ? "s" : ""}`
                : "Temporary account"
              }
            </p>
          </div>
          <button
            onClick={() => navigate("/signup")}
            style={{
              padding: "6px 12px",
              borderRadius: "10px",
              background: "#ff6b00",
              color: "white",
              fontWeight: 700,
              fontSize: "11px",
              border: "none",
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0
            }}
          >
            Save Account
          </button>
        </div>
      )}

      {/* ── Search Bar ── */}
      <div style={{ padding: "12px 16px 0" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: searchBg,
          border: `1px solid ${searchBorder}`,
          borderRadius: "14px",
          padding: "12px 16px"
        }}>
          <FaSearch
            onClick={handleSearch}
            style={{ color: searchIcon, fontSize: "13px", flexShrink: 0, cursor: "pointer" }}
          />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            placeholder="Search here..."
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              color: searchInput,
              fontSize: "14px",
              flex: 1,
              padding: 0
            }}
          />
        </div>
      </div>

      {normalizedSearch && (
        <div style={{ padding: "12px 16px 0" }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "12px"
          }}>
            <div>
              <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0, color: sectionTitle }}>
                Search results
              </h2>
              <p style={{ fontSize: "12px", color: cardMuted, margin: "4px 0 0" }}>
                {searchResults.length} item{searchResults.length === 1 ? "" : "s"} found for “{search.trim()}”
              </p>
            </div>
            <button
              onClick={() => navigate(`/menu?search=${encodeURIComponent(search.trim())}`)}
              style={{
                background: "rgba(255,107,0,0.12)",
                color: "#ff6b00",
                border: "none",
                borderRadius: "8px",
                padding: "6px 12px",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              View full menu
            </button>
          </div>

          {searchResults.length > 0 ? (
            <div style={{ display: "grid", gap: "10px" }}>
              {searchResults.map(item => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/menu?search=${encodeURIComponent(search.trim())}&category=${encodeURIComponent(item.category)}`)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    background: cardBg,
                    border: `1px solid ${cardBorder}`,
                    borderRadius: "16px",
                    padding: "12px",
                    cursor: "pointer"
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: "72px", height: "72px", objectFit: "cover", borderRadius: "14px" }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: "14px", fontWeight: 700, color: cardText, margin: "0 0 4px" }}>
                      {item.name}
                    </p>
                    <p style={{ fontSize: "11px", color: cardMuted, margin: 0 }}>
                      {item.category} · {item.price.toLocaleString()} BIF
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: "13px", color: cardMuted, margin: 0 }}>
              No menu items match “{search.trim()}”. Try another keyword.
            </p>
          )}
        </div>
      )}

      {/* ── Top Rated ── */}
      <div style={{ marginTop: "20px" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          marginBottom: "12px"
        }}>
          <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0, color: sectionTitle }}>
            Top Rated
          </h2>
          <button
            onClick={() => navigate("/menu")}
            style={{
              background: "rgba(255,107,0,0.12)",
              color: "#ff6b00",
              border: "none",
              borderRadius: "8px",
              padding: "4px 10px",
              fontSize: "11px",
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            See all →
          </button>
        </div>

        <div style={{
          display: "flex",
          gap: "12px",
          overflowX: "auto",
          padding: "0 16px 4px",
          scrollbarWidth: "none"
        }}>
          {TOP_ITEMS.map(item => (
            <div
              key={item.id}
              onClick={() => navigate("/menu")}
              style={{
                flexShrink: 0,
                width: "42vw",
                maxWidth: "170px",
                background: cardBg,
                borderRadius: "16px",
                overflow: "hidden",
                cursor: "pointer",
                border: `1px solid ${cardBorder}`,
                transition: "transform 0.2s"
              }}
            >
              <div style={{ width: "100%", aspectRatio: "4/3", overflow: "hidden" }}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  loading="lazy"
                />
              </div>
              <div style={{ padding: "10px 10px 12px" }}>
                <p style={{
                  fontSize: "12px", fontWeight: 700, color: cardText,
                  margin: "0 0 6px",
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                }}>
                  {item.name}
                </p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaStar style={{ color: "#ff6b00", fontSize: "10px" }} />
                    <span style={{ color: cardMuted, fontSize: "11px" }}>{item.rating}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaClock style={{ color: cardMuted2, fontSize: "10px" }} />
                    <span style={{ color: cardMuted2, fontSize: "11px" }}>{item.time}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Suggested ── */}
      <div style={{ marginTop: "24px", padding: "0 16px" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "12px"
        }}>
          <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0, color: sectionTitle }}>
            Suggested
          </h2>
          <button
            onClick={() => navigate("/menu")}
            style={{
              background: "rgba(255,107,0,0.12)",
              color: "#ff6b00",
              border: "none",
              borderRadius: "8px",
              padding: "4px 10px",
              fontSize: "11px",
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            See all →
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {SUGGESTED.map(item => (
            <div
              key={item.id}
              onClick={() => navigate("/menu")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: suggestBg,
                borderRadius: "16px",
                padding: "10px",
                cursor: "pointer",
                border: `1px solid ${suggestBorder}`,
                transition: "transform 0.2s"
              }}
            >
              <div style={{
                width: "64px", height: "64px",
                borderRadius: "12px", overflow: "hidden", flexShrink: 0
              }}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  loading="lazy"
                />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  fontSize: "14px", fontWeight: 700, color: suggestText,
                  margin: "0 0 4px",
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                }}>
                  {item.name}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaStar style={{ color: "#ff6b00", fontSize: "10px" }} />
                    <span style={{ color: cardMuted, fontSize: "12px" }}>{item.rating}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaClock style={{ color: cardMuted2, fontSize: "10px" }} />
                    <span style={{ color: cardMuted2, fontSize: "12px" }}>{item.time}</span>
                  </div>
                </div>
              </div>

              <span style={{
                fontSize: "10px", fontWeight: 600,
                padding: "4px 10px", borderRadius: "999px",
                background: "rgba(255,107,0,0.1)", color: "#ff6b00",
                flexShrink: 0,
                border: "1px solid rgba(255,107,0,0.15)"
              }}>
                {item.tag}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

export default HomePage