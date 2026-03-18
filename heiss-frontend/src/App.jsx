import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"
import { useState } from "react"
import MenuPage from './pages/MenuPage'
import OrderPage from './pages/OrderPage'
import AdminPage from './pages/AdminPage'
import CartPage from "./pages/CartPage"
import AdminLogin from "./pages/AdminLogin"
import KitchenDashboard from "./pages/KitchenDashboard"
import OrderTracking from "./pages/OrderTracking"
import ProtectedRoute from "./components/ProtectedRoute"
import Navbar from "./components/Navbar"
import HomePage from "./pages/HomePage"
import ShipPage from "./pages/ShipPage"
import AccountPage from "./pages/AccountPage"
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"

// ✅ Separate component so we can use useLocation inside BrowserRouter
function AppContent() {
  const [cart, setCart] = useState([])
  const location = useLocation()

  // Pages where navbar should NOT appear
  const hideNavbar = ["/admin", "/admin-login", "/kitchen"].includes(location.pathname)

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/ship" element={<ShipPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/track/:id" element={<OrderTracking />} />

        <Route
          path="/account"
          element={
            <ProtectedRoute requiredRole="customer">
              <AccountPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/kitchen"
          element={
            <ProtectedRoute requiredRole="admin">
              <KitchenDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminPage />
            </ProtectedRoute>
          }
        />

        <Route path="/admin-login" element={<AdminLogin />} />

        <Route
          path="/menu"
          element={<MenuPage cart={cart} setCart={setCart} />}
        />

        <Route
          path="/cart"
          element={<CartPage cart={cart} setCart={setCart} />}
        />

        <Route path="/order" element={<OrderPage />} />
      </Routes>

      {/* ✅ Only show navbar on customer pages */}
      {!hideNavbar && <Navbar />}
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App