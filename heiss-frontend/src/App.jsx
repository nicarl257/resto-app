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

function App() {
   const [cart, setCart] = useState([])
  return (
    <BrowserRouter>
    <Routes>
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
          path="/"
          element={<MenuPage cart={cart} setCart={setCart} />}
      />

       <Route path="/cart"
        element={<CartPage cart={cart} setCart={setCart} />}
      />
      <Route path="/order" element={<OrderPage />} />
      <Route path="/admin" element={<AdminPage />} />
    <Route path="/admin-login" element={<AdminLogin />} />

    <Route
      path="/admin"
      element={
        <ProtectedRoute>
          <AdminPage />
        </ProtectedRoute>
            }
      />
    </Routes>
    </BrowserRouter>
  )
}

export default App
