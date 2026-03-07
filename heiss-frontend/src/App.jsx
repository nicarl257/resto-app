import { BrowserRouter, Routes, Route } from "react-router-dom"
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

function App() {
   const [cart, setCart] = useState([])
  return (
    <BrowserRouter>

    <Routes>
      <Route path="/ship" element={<ShipPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/" element={<HomePage />} />
      <Route path="/track/:id" element={<OrderTracking />} />

      <Route
        path="/kitchen"
        element={
        <ProtectedRoute>
          <KitchenDashboard/>
        </ProtectedRoute>
        }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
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
        <Navbar />
      </BrowserRouter>
  )
}

export default App
