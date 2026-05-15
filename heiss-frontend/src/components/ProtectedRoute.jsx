import { Navigate } from "react-router-dom"
import { isLoggedIn, getRole } from "../utils/auth"

export default function ProtectedRoute({ children, requiredRole }) {
  if (!isLoggedIn()) {
    if (requiredRole === "admin") return <Navigate to="/admin-login" />
    if (requiredRole === "staff") return <Navigate to="/staff/login" />
    return <Navigate to="/login" />
  }

  const role = getRole()

  if (requiredRole === "admin" && role !== "admin") {
    return <Navigate to="/login" />
  }

  if (requiredRole === "staff") {
    const isStaffRole = role === "waiter" || role === "cashier" || role === "manager"
    if (!isStaffRole) return <Navigate to="/staff/login" />
  }

  if (requiredRole === "customer" && role !== "customer") {
    return <Navigate to="/login" />
  }

  return children
}