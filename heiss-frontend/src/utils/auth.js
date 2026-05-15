import { jwtDecode } from "jwt-decode"

export function getToken() {
  return localStorage.getItem("token")
}

export function setToken(token) {
  localStorage.setItem("token", token)
}

export function clearToken() {
  localStorage.removeItem("token")
  localStorage.removeItem("user")
  localStorage.removeItem("staff")
}

export function getRole() {
  const token = getToken()
  if (!token) return null
  try {
    const decoded = jwtDecode(token)
    return decoded.role || null
  } catch {
    return null
  }
}

export function isAdmin() {
  return getRole() === "admin"
}

export function isStaff() {
  const role = getRole()
  return role === "waiter" || role === "cashier" || role === "manager"
}

export function isCustomer() {
  return getRole() === "customer"
}

export function isLoggedIn() {
  const token = getToken()
  if (!token) return false
  try {
    const decoded = jwtDecode(token)
    const now = Date.now() / 1000
    return decoded.exp > now
  } catch {
    return false
  }
}

export function getDecoded() {
  const token = getToken()
  if (!token) return null
  try {
    return jwtDecode(token)
  } catch {
    return null
  }
}