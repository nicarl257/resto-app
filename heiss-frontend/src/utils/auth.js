// Decode JWT payload without verification (backend verifies)
export function decodeToken(token) {
  try {
    const payload = token.split(".")[1]
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

export function getRole() {
  const token = localStorage.getItem("token")
  if (!token) return null
  const decoded = decodeToken(token)
  return decoded?.role || null
}

export function getUserId() {
  const token = localStorage.getItem("token")
  if (!token) return null
  const decoded = decodeToken(token)
  return decoded?.id || null
}

export function isTokenExpired() {
  const token = localStorage.getItem("token")
  if (!token) return true
  const decoded = decodeToken(token)
  if (!decoded?.exp) return true
  return decoded.exp * 1000 < Date.now()
}

export function logout() {
  localStorage.removeItem("token")
  localStorage.removeItem("user")
  localStorage.removeItem("staff")
}