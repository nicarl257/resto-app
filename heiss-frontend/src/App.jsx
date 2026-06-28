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
import StaffManagement from "./pages/StaffManagement"
import CustomersPage from "./pages/CustomersPage"
import StaffLogin from "./pages/StaffLogin"
import StaffDashboard from "./pages/StaffDashboard"
import SettingsPage from "./pages/SettingsPage"
import { ThemeProvider } from "./context/ThemeContext"

function AppContent() {
  const [cart, setCart] = useState([])
  const location = useLocation()

  const hideNavbar = [
    "/admin",
    "/admin/staff",
    "/admin/users",
    "/admin-login",
    "/kitchen",
    "/staff/login",
    "/staff/dashboard"
  ].includes(location.pathname)

  return (
    <>
      <Routes>
        <Route path="/"        element={<HomePage />} />
        <Route path="/ship"    element={<ShipPage />} />
        <Route path="/login"   element={<LoginPage />} />
        <Route path="/signup"  element={<SignupPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/track/:id" element={<OrderTracking />} />
        <Route path="/staff/login"     element={<StaffLogin />} />
        <Route path="/staff/dashboard" element={<StaffDashboard />} />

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

        {/* Staff management */}
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute requiredRole="admin">
              <StaffManagement />
            </ProtectedRoute>
          }
        />

        {/* Users page — customers + guests */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole="admin">
              <CustomersPage />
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

      {!hideNavbar && <Navbar />}
    </>
  )
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App