require("dotenv").config()

const redis = require("./config/redis")
const { cacheMiddleware, invalidateCache } = require("./middleware/cache")
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const http = require("http")
const { Server } = require("socket.io")

const Admin = require("./models/Admin")
const Order = require("./models/Order")
const User = require("./models/User")
const Staff = require("./models/Staff")

const app = express()
const server = http.createServer(app)

const PORT = process.env.PORT || 5000

// ======================
// Middleware
// ======================
app.use(cors({ origin: "https://resto-app-7jcf.onrender.com" }))
app.use(express.json())

// ======================
// Socket.IO
// ======================
const io = new Server(server, {
  cors: { origin: "http://localhost:5173" }
})

io.on("connection", socket => {
  console.log("🔥 Client connected:", socket.id)
  socket.on("disconnect", () => console.log("❌ Disconnected:", socket.id))
})

// ======================
// MongoDB Connection
// ======================
async function createAdmin() {
  const exists = await Admin.findOne({ username: "admin" })
  if (!exists) {
    const hashed = await bcrypt.hash("admin123", 10)
    await Admin.create({ username: "admin", password: hashed })
    console.log("✅ Default admin created")
  }
}

async function connectMongo() {
  try {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not set")
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    console.log("✅ MongoDB Connected")
    await createAdmin()
  } catch (err) {
    console.error("MongoDB Error:", err.message)
  }
}

connectMongo()

// ======================
// Auth Middleware (Admin)
// ======================
function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header) return res.status(401).json({ error: "No token" })
  try {
    const token = header.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    console.log("authMiddleware: decoded token =", decoded)
    if (decoded.role !== "admin") {
      console.log("authMiddleware: role check failed. Expected 'admin', got:", decoded.role)
      return res.status(403).json({ error: "Admin access required" })
    }
    req.adminId = decoded.id
    next()
  } catch (err) {
    console.error("authMiddleware: token verification failed:", err.message)
    res.status(401).json({ error: "Invalid token" })
  }
}

// ======================
// Staff Auth Middleware
// ======================
function staffMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header) return res.status(401).json({ error: "No token" })
  try {
    const token = header.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded.type !== "staff") return res.status(403).json({ error: "Not a staff token" })
    req.staffId = decoded.staffId
    req.staffDbId = decoded.dbId
    req.staffRole = decoded.role
    next()
  } catch {
    res.status(401).json({ error: "Invalid token" })
  }
}

// ======================
// Customer Auth Middleware
// Accepts both regular customer tokens AND guest tokens
// ======================
function customerMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header) return res.status(401).json({ error: "No token" })
  try {
    const token = header.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Accept both customer and guest roles
    if (decoded.role !== "customer" && decoded.role !== "guest") {
      return res.status(403).json({ error: "Access denied" })
    }

    req.userId = decoded.id
    req.userRole = decoded.role
    next()
  } catch {
    res.status(401).json({ error: "Invalid token" })
  }
}

// ======================
// Health Check
// ======================
app.get("/", (req, res) => {
  res.json({ message: "HEISS Backend Running" })
})

// ======================
// REDIS TEST
// ======================
app.get("/api/redis-test", async (req, res) => {
  try {
    await redis.set("test_key", "HEISS Redis Working!")
    const value = await redis.get("test_key")
    res.json({ success: true, value })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// ======================
// ADMIN LOGIN
// ======================
app.post("/api/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) return res.status(400).json({ error: "Missing fields" })
    const admin = await Admin.findOne({ username })
    if (!admin) return res.status(400).json({ error: "Invalid credentials" })
    const match = await bcrypt.compare(password, admin.password)
    if (!match) return res.status(400).json({ error: "Invalid credentials" })
    const token = jwt.sign({ id: admin._id, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "8h" })
    res.json({ token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// CUSTOMER REGISTER
// ======================
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) return res.status(400).json({ error: "All fields required" })
    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ error: "Email already registered" })
    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashed })
    const token = jwt.sign(
      { id: user._id.toString(), role: "customer" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )
    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        loyaltyPoints: user.loyaltyPoints,
        profilePicture: user.profilePicture
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// CUSTOMER LOGIN
// ======================
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: "All fields required" })
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ error: "Invalid credentials" })
    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(400).json({ error: "Invalid credentials" })
    const token = jwt.sign(
      { id: user._id.toString(), role: "customer" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )
    res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        loyaltyPoints: user.loyaltyPoints,
        profilePicture: user.profilePicture
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// GUEST LOGIN
// Requires only name + phone.
// Creates a temporary user in MongoDB with expiresAt = now + 2 days.
// MongoDB TTL index auto-deletes the document after 2 days.
// ======================
app.post("/api/auth/guest", async (req, res) => {
  try {
    const { name, phone } = req.body

    if (!name || !name.trim()) return res.status(400).json({ error: "Name is required" })
    if (!phone || !phone.trim()) return res.status(400).json({ error: "Phone number is required" })
    if (phone.trim().length < 8) return res.status(400).json({ error: "Enter a valid phone number" })

    // Set expiry to 2 days from now
    const expiresAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)

    const guest = await User.create({
      name: name.trim(),
      phone: phone.trim(),
      role: "guest",
      expiresAt,
      // No email, no password for guests
      email: undefined,
      password: undefined
    })

    // Guest token expires in 2 days matching the DB record
    const token = jwt.sign(
      { id: guest._id.toString(), role: "guest" },
      process.env.JWT_SECRET,
      { expiresIn: "2d" }
    )

    console.log(`👤 Guest created: ${guest.name} (${guest.phone}) — expires ${expiresAt.toISOString()}`)

    res.status(201).json({
      token,
      user: {
        id: guest._id.toString(),
        name: guest.name,
        phone: guest.phone,
        role: guest.role,
        expiresAt: guest.expiresAt
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// UPDATE CUSTOMER PROFILE PICTURE
// ======================
app.put("/api/auth/profile-picture", customerMiddleware, async (req, res) => {
  try {
    const { profilePicture } = req.body
    if (!Object.prototype.hasOwnProperty.call(req.body, "profilePicture")) {
      return res.status(400).json({ error: "No profile picture value provided" })
    }
    const user = await User.findByIdAndUpdate(
      req.userId,
      { profilePicture: profilePicture || null },
      { new: true }
    ).select("-password")
    await invalidateCache(`user:${req.userId}`)
    res.json({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      loyaltyPoints: user.loyaltyPoints,
      profilePicture: user.profilePicture
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// GET CURRENT USER
// ======================
app.get("/api/auth/me", customerMiddleware, async (req, res, next) => {
  const middleware = await cacheMiddleware(`user:${req.userId}`, 120)
  middleware(req, res, next)
}, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password")
    if (!user) return res.status(404).json({ error: "User not found" })
    res.json({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      loyaltyPoints: user.loyaltyPoints,
      profilePicture: user.profilePicture,
      expiresAt: user.expiresAt
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// STAFF LOGIN
// ======================
app.post("/api/staff/login", async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) return res.status(400).json({ error: "All fields required" })
    const staff = await Staff.findOne({ username, active: true })
    if (!staff) return res.status(400).json({ error: "Invalid credentials" })
    const match = await bcrypt.compare(password, staff.password)
    if (!match) return res.status(400).json({ error: "Invalid credentials" })
    const token = jwt.sign(
      { staffId: staff.staffId, dbId: staff._id, type: "staff", role: staff.role },
      process.env.JWT_SECRET,
      { expiresIn: "12h" }
    )
    res.json({
      token,
      staff: {
        id: staff._id,
        staffId: staff.staffId,
        name: staff.name,
        role: staff.role,
        profilePicture: staff.profilePicture
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// CREATE STAFF (Admin only)
// ======================
app.post("/api/staff/create", authMiddleware, async (req, res) => {
  try {
    const { staffId, name, username, password, role, profilePicture } = req.body
    if (!staffId || !name || !username || !password || !profilePicture)
      return res.status(400).json({ error: "All fields including profile picture required" })
    const exists = await Staff.findOne({ $or: [{ username }, { staffId }] })
    if (exists) return res.status(400).json({ error: "Username or Staff ID already exists" })
    const hashed = await bcrypt.hash(password, 10)
    const staff = await Staff.create({
      staffId, name, username,
      password: hashed,
      role: role || "waiter",
      profilePicture,
      createdBy: req.adminId
    })
    await invalidateCache("staff:all")
    res.status(201).json({
      id: staff._id,
      staffId: staff.staffId,
      name: staff.name,
      username: staff.username,
      role: staff.role,
      profilePicture: staff.profilePicture,
      active: staff.active
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// GET ALL STAFF (Admin only)
// ======================
app.get("/api/staff", authMiddleware, async (req, res, next) => {
  const middleware = await cacheMiddleware("staff:all", 60)
  middleware(req, res, next)
}, async (req, res) => {
  try {
    const staffList = await Staff.find().select("-password").sort({ createdAt: -1 })
    res.json(staffList)
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// GET ALL USERS (Admin only)
// ======================
app.get("/api/users", authMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 })
    res.json(users)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// UPDATE STAFF (Admin only)
// ======================
app.put("/api/staff/:id", authMiddleware, async (req, res) => {
  try {
    const { name, role, active, password, profilePicture } = req.body
    const update = { name, role, active }
    if (password) update.password = await bcrypt.hash(password, 10)
    if (profilePicture) update.profilePicture = profilePicture
    const staff = await Staff.findByIdAndUpdate(req.params.id, update, { new: true }).select("-password")
    if (!staff) return res.status(404).json({ error: "Staff not found" })
    await invalidateCache("staff:all")
    res.json(staff)
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// DELETE STAFF (Admin only)
// ======================
app.delete("/api/staff/:id", authMiddleware, async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true }
    ).select("-password")
    if (!staff) return res.status(404).json({ error: "Staff not found" })
    await invalidateCache("staff:all")
    res.json({ message: "Staff deactivated", staff })
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// CREATE ORDER
// Now requires a valid token (customer or guest).
// Also stores removedIngredients and note per item.
// ======================
app.post("/api/orders", customerMiddleware, async (req, res) => {
  try {
    const { tableNumber, cart, isGuest } = req.body

    if (!tableNumber) return res.status(400).json({ error: "Table number required" })
    if (!cart || cart.length === 0) return res.status(400).json({ error: "Cart is empty" })

    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

    // Normalise cart items — preserve removedIngredients and note
    const normalisedCart = cart.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image || "",
      removedIngredients: item.removedIngredients || [],
      note: item.note || ""
    }))

    const order = await Order.create({
      tableNumber,
      cart: normalisedCart,
      totalPrice,
      status: "pending",
      userId: req.userId,
      isGuest: isGuest || req.userRole === "guest"
    })

    await invalidateCache("orders:all", `orders:user:${req.userId}`)

    io.emit("new-order", order)
    res.status(201).json(order)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// GET ALL ORDERS (Kitchen/Admin/Staff)
// ======================
app.get("/api/orders", async (req, res, next) => {
  const middleware = await cacheMiddleware("orders:all", 30)
  middleware(req, res, next)
}, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// GET MY ORDERS (Customer or Guest)
// ======================
app.get("/api/orders/mine", customerMiddleware, async (req, res, next) => {
  const middleware = await cacheMiddleware(`orders:user:${req.userId}`, 30)
  middleware(req, res, next)
}, async (req, res) => {
  try {
    const orders = await Order.find({
      userId: new mongoose.Types.ObjectId(req.userId)
    }).sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})
// ======================
// GET ORDERS BY USER ID (Admin only)
// Add this route BEFORE the GET /api/orders/:id route in server.js
// ======================
app.get("/api/users/:id/orders", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({
      userId: new mongoose.Types.ObjectId(req.params.id)
    }).sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})
// ======================
// GET ORDER BY ID
// ======================
app.get("/api/orders/:id", async (req, res, next) => {
  const middleware = await cacheMiddleware(`order:${req.params.id}`, 30)
  middleware(req, res, next)
}, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ error: "Order not found" })
    res.json(order)
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// UPDATE ORDER STATUS
// ======================
app.put("/api/orders/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body
    const valid = ["pending", "preparing", "ready", "served", "cancelled"]
    if (!valid.includes(status)) return res.status(400).json({ error: "Invalid status" })
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
    if (!order) return res.status(404).json({ error: "Order not found" })
    const cacheKeys = ["orders:all", `order:${req.params.id}`]
    if (order.userId) cacheKeys.push(`orders:user:${order.userId}`)
    await invalidateCache(...cacheKeys)
    io.emit("order-updated", order)
    res.json(order)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use.`)
    process.exit(1)
  }
  throw err
})

server.listen(PORT, () => console.log(`🚀 Server running on ${PORT}`))