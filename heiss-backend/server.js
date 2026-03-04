require("dotenv").config()

const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const http = require("http")
const { Server } = require("socket.io")

const Admin = require("./models/Admin")
const Order = require("./models/Order")

const app = express()
const server = http.createServer(app)

const PORT = process.env.PORT || 5000

// ======================
// Middleware
// ======================
app.use(cors({
  origin: "http://localhost:5173"
}))
app.use(express.json())

// ======================
// MongoDB Connection
// ======================
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.error("MongoDB Error:", err))

// ======================
// Socket.IO
// ======================
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173"
  }
})

io.on("connection", socket => {
  console.log("🔥 Kitchen connected:", socket.id)

  socket.on("disconnect", () => {
    console.log("❌ Disconnected:", socket.id)
  })
})

// ======================
// Create Admin (run once)
// ======================
async function createAdmin() {
  const exists = await Admin.findOne({ username: "admin" })

  if (!exists) {
    const hashed = await bcrypt.hash("admin123", 10)

    await Admin.create({
      username: "admin",
      password: hashed
    })

    console.log("✅ Default admin created")
  }
}

// ======================
// Auth Middleware
// ======================
function authMiddleware(req, res, next) {
  const header = req.headers.authorization

  if (!header)
    return res.status(401).json({ error: "No token" })

  try {
    const token = header.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.adminId = decoded.id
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
// ADMIN LOGIN
// ======================
app.post("/api/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password)
      return res.status(400).json({ error: "Missing fields" })

    const admin = await Admin.findOne({ username })

    if (!admin)
      return res.status(400).json({ error: "Invalid credentials" })

    const match = await bcrypt.compare(password, admin.password)

    if (!match)
      return res.status(400).json({ error: "Invalid credentials" })

    const token = jwt.sign(
      { id: admin._id },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    )

    res.json({ token })

  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// CREATE ORDER
// ======================
app.post("/api/orders", async (req, res) => {
  try {
    const { tableNumber, cart } = req.body

    if (!tableNumber)
      return res.status(400).json({ error: "Table required" })

    if (!cart || cart.length === 0)
      return res.status(400).json({ error: "Cart empty" })

    const totalPrice = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )

    const order = await Order.create({
      tableNumber,
      cart,
      totalPrice,
      status: "pending"
    })

    // 🔥 LIVE UPDATE
    io.emit("new-order", order)

    res.status(201).json(order)

  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// GET ORDERS (Kitchen)
// ======================
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
// UPDATE STATUS
// ======================
app.put("/api/orders/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body

    const valid = [
      "pending",
      "preparing",
      "ready",
      "served",
      "cancelled"
    ]

    if (!valid.includes(status))
      return res.status(400).json({ error: "Invalid status" })

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )

    if (!order)
      return res.status(404).json({ error: "Order not found" })

    // 🔥 LIVE STATUS UPDATE
    io.emit("order-updated", order)

    res.json(order)

  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Server error" })
  }
})
app.get("/api/orders/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)

    if (!order)
      return res.status(404).json({ error: "Order not found" })

    res.json(order)

  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

// ======================
server.listen(PORT, () =>
  console.log(`🚀 Server running on ${PORT}`)
)