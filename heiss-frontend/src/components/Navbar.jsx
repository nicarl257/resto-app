import { Link, useLocation } from "react-router-dom";
import { FaHome, FaClipboardList, FaChartPie, FaCog } from "react-icons/fa";

function Navbar() {
  const location = useLocation();

  const navItem = (path, icon, label) => {
    const active = location.pathname === path;

    return (
      <Link
        to={path}
        className={`
          flex flex-col items-center justify-center
          w-1/5 text-center
          py-3 rounded-2xl
          transition-transform duration-200
          ${active
            ? "bg-purple-100 text-purple-600 shadow-md"
            : "text-gray-400 hover:text-gray-600 hover:scale-110"
          }
        `}
      >
        <span className="text-2xl sm:text-3xl">{icon}</span>
        <span className="text-sm sm:text-base font-medium">{label}</span>
      </Link>
    );
  };

  return (
   <div className="fixed bottom-0 left-0 right-0 w-full px-[3%] pb-4 bg-white z-50 shadow-2xl">
      <div className="
        bg-white
        shadow-2xl
        rounded-t-3xl
        flex justify-between items-center
        py-2 sm:py-3
      ">
        {navItem("/", <FaHome />, "Home")}
        {navItem("/menu", <FaClipboardList />, "Menu")}
        {navItem("/ship", <FaChartPie />, "Ship")}
        {navItem("/order", <FaClipboardList />, "Orders")}
        {navItem("/account", <FaCog />, "Account")}
      </div>
    </div>
  );
}

export default Navbar;