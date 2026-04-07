import { Link, useLocation } from "react-router-dom"
import { FaHome, FaClipboardList, FaChartPie, FaCog } from "react-icons/fa"

function BottomNavbar() {
  const location = useLocation()

  const navItem = (path, icon, label) => {
    const active = location.pathname === path

    return (
      <Link
        to={path}
        className={`flex items-center gap-2 px-4 py-2 rounded-full transition ${
          active ? "bg-purple-200 text-purple-700" : "text-gray-500"
        }`}
      >
        {icon}
        {active && <span className="text-sm font-medium">{label}</span>}
      </Link>
    )
  }

  return (
    <div className="fixed bottom-6 left-0 right-0 flex justify-center z-50">
      
      <div className="bg-white shadow-xl rounded-2xl px-4 py-3 flex gap-4 items-center">

        {navItem("/", <FaHome />, "Home")}
        {navItem("/menu", <FaClipboardList />, "Menu")}
        {navItem("/ship", <FaChartPie />, "Ship")}
        {navItem("/order", <FaClipboardList />, "Orders")}
        {navItem("/account", <FaCog />, "Account")}

      </div>

    </div>
  )
}

export default BottomNavbar