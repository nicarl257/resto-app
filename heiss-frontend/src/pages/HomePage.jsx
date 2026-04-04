import { useState } from "react"
import { useNavigate } from "react-router-dom"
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
  { id: 6, name: "Shawarma",  rating: 4.3, time: "12 min", tag: "New",      image: "/images/shawarma.jpg" },
  { id: 7, name: "Fruit Salad",   rating: 4.6, time: "8 min",  tag: "Healthy",  image: "/images/fruit_salad.jpg" },
  { id: 8, name: "Chips Masala",  rating: 4.4, time: "10 min", tag: "Trending", image: "/images/chips_masala.jpg" },
]

function HomePage() {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState("main")
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem("user") || "null")
  const firstName = user?.name?.split(" ")[0] || "there"

  const timeOfDay = () => {
    const h = new Date().getHours()
    if (h < 12) return "morning"
    if (h < 17) return "afternoon"
    return "evening"
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f0f",
      fontFamily: "system-ui, sans-serif",
      color: "white",
      paddingBottom: "100px"
    }}>

      {/* ── Hero Section ── */}
      <div style={{
        position: "relative",
        height: "260px",
        overflow: "hidden"
      }}>
        {/* Hero background image */}
        <img
          src="/images/homepage.jpg"
          alt="hero"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block"
          }}
        />

        {/* Dark overlay */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.75) 100%)"
        }} />

        {/* Top bar inside hero */}
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "48px 20px 0",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between"
        }}>
          <div>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              marginBottom: "2px"
            }}>
              <FaMapMarkerAlt style={{ color: "#ff6b00", fontSize: "11px" }} />
              <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px", fontWeight: 500 }}>
                HEISS Restaurant
              </span>
            </div>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "10px", margin: 0 }}>
              Locate your table &amp; order today
            </p>
          </div>

          {/* Avatar — small and fixed */}
          <div
            onClick={() => navigate("/account")}
             style={{
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                overflow: "hidden", 
                background: "rgba(177, 175, 145, 0.51)",
                border: "3px solid rgba(255,255,255,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
              }}
          >
                {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                    ) : (
                <span style={{ fontSize: "28px", fontWeight: 800, color: "#ff6b00" }}>
                  {user.name[0].toUpperCase()}
                </span>
                )}
          </div>
        </div>

        {/* Hero text — bottom of hero */}
        <div style={{
          position: "absolute",
          bottom: "20px",
          left: "20px",
          right: "20px"
        }}>
          <p style={{
            color: "rgba(255,255,255,0.6)",
            fontSize: "13px",
            margin: "0 0 4px"
          }}>
            Good {timeOfDay()}{user ? `, ${firstName}` : ""} 👋
          </p>
          <h1 style={{
            color: "white",
            fontSize: "24px",
            fontWeight: 800,
            margin: 0,
            lineHeight: 1.2
          }}>
            Delicious Food Is<br />Waiting For You
          </h1>
        </div>
      </div>

      {/* ── Search Bar ── */}
      <div style={{ padding: "16px 16px 0" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: "#1a1a1a",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "14px",
          padding: "12px 16px"
        }}>
          <FaSearch style={{ color: "rgba(255,255,255,0.2)", fontSize: "13px", flexShrink: 0 }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search here..."
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              color: "white",
              fontSize: "14px",
              flex: 1,
              padding: 0
            }}
          />
        </div>
      </div>

      {/* ── Categories ── */}
      <div style={{ padding: "16px 16px 0" }}>
        <div style={{
          display: "flex",
          gap: "8px",
          overflowX: "auto",
          paddingBottom: "4px"
        }}>
          {CATEGORIES.map(cat => {
            const active = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 14px",
                  borderRadius: "12px",
                  flexShrink: 0,
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "none",
                  transition: "all 0.2s",
                  background: active ? "#ff6b00" : "#1a1a1a",
                  color: active ? "white" : "rgba(255,255,255,0.35)",
                  boxShadow: active ? "0 4px 12px rgba(255,107,0,0.3)" : "none"
                }}
              >
                <span style={{ fontSize: "13px" }}>{cat.icon}</span>
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Top Rated ── */}
      <div style={{ marginTop: "20px" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          marginBottom: "12px"
        }}>
          <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0 }}>Top Rated</h2>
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
                background: "#1a1a1a",
                borderRadius: "16px",
                overflow: "hidden",
                cursor: "pointer",
                border: "1px solid rgba(255,255,255,0.05)",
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
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "white",
                  margin: "0 0 6px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}>
                  {item.name}
                </p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaStar style={{ color: "#ff6b00", fontSize: "10px" }} />
                    <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "11px" }}>{item.rating}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaClock style={{ color: "rgba(255,255,255,0.2)", fontSize: "10px" }} />
                    <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px" }}>{item.time}</span>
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
          <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0 }}>Suggested</h2>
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
                background: "#1a1a1a",
                borderRadius: "16px",
                padding: "10px",
                cursor: "pointer",
                border: "1px solid rgba(255,255,255,0.04)",
                transition: "transform 0.2s"
              }}
            >
              {/* Thumbnail */}
              <div style={{
                width: "64px",
                height: "64px",
                borderRadius: "12px",
                overflow: "hidden",
                flexShrink: 0
              }}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  loading="lazy"
                />
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "white",
                  margin: "0 0 4px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}>
                  {item.name}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaStar style={{ color: "#ff6b00", fontSize: "10px" }} />
                    <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "12px" }}>{item.rating}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaClock style={{ color: "rgba(255,255,255,0.2)", fontSize: "10px" }} />
                    <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "12px" }}>{item.time}</span>
                  </div>
                </div>
              </div>

              {/* Tag */}
              <span style={{
                fontSize: "10px",
                fontWeight: 600,
                padding: "4px 10px",
                borderRadius: "999px",
                background: "rgba(255,107,0,0.1)",
                color: "#ff6b00",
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