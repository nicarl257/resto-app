import { Navigate } from "react-router-dom"

export default function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token")
  const user = JSON.parse(localStorage.getItem("user") || "null")

  if (!token) {
    // No token at all — redirect to correct login
    return <Navigate to={requiredRole === "admin" ? "/admin-login" : "/login"} />
  }

  if (requiredRole === "admin" && user?.role === "customer") {
    // Customer trying to access admin page
    return <Navigate to="/account" />
  }

  if (requiredRole === "customer" && !user) {
    // No user object stored
    return <Navigate to="/login" />
  }

  return children
}