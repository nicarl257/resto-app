import { Navigate } from "react-router-dom"

export default function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token")

  if (!token) {
    if (requiredRole === "admin") return <Navigate to="/admin-login" />
    return <Navigate to="/login" />
  }

  return children
}