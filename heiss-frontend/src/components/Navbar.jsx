import { Link, useLocation } from "react-router-dom"
import { FaHome, FaClipboardList, FaShippingFast, FaReceipt, FaCog } from "react-icons/fa"
import { useTheme } from "../context/ThemeContext"

function Navbar() {
  const location = useLocation()
  const { isLight } = useTheme()

  const navItem = (path, icon, label) => {
    const active = location.pathname === path
    const activeColor = isLight ? "#111827" : "white"
    const inactiveColor = isLight ? "rgba(17,24,39,0.48)" : "rgba(255,255,255,0.3)"

    return (
      <Link
        to={path}
        className="flex flex-col items-center justify-center flex-1 gap-1 py-1"
      >
        <span style={{
          fontSize: "18px",
          color: active ? activeColor : inactiveColor,
          transition: "color 0.2s"
        }}>
          {icon}
        </span>
        <span style={{
          fontSize: "10px",
          fontWeight: 500,
          color: active ? activeColor : inactiveColor,
          transition: "color 0.2s"
        }}>
          {label}
        </span>
      </Link>
    )
  }

  return (
    <div style={{
      position: "fixed",
      bottom: "8px",
      left: "8px",
      right: "8px",
      zIndex: 50
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        padding: "10px 16px",
        borderRadius: "30px",
        background: isLight ? "rgba(255,250,242,0.92)" : "rgba(20,20,20,0.85)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: isLight ? "1px solid rgba(31,41,55,0.1)" : "1px solid rgba(255,255,255,0.08)",
        boxShadow: isLight ? "0 8px 30px rgba(31,41,55,0.14)" : "0 8px 32px rgba(0,0,0,0.4)"
      }}>
        {navItem("/", <FaHome />, "Home")}
        {navItem("/menu", <FaClipboardList />, "Menu")}
        {navItem("/ship", <FaShippingFast />, "Ship")}
        {navItem("/order", <FaReceipt />, "Orders")}
        {navItem("/settings", <FaCog />, "Settings")}
      </div>
    </div>
  )
}

export default Navbar
