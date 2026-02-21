require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")
console.log("MONGO_URI:", process.env.MONGO_URI)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err))

const cors = require("cors")

const app = express()
const PORT = 5000
const bcrypt = require("bcryptjs")
const Admin = require("./models/Admin")

async function createAdmin() {
  const hashedPassword = await bcrypt.hash("admin123", 10)

  await Admin.create({
    username: "admin",
    password: hashedPassword
  })

  console.log("Admin created")
}
const jwt = require("jsonwebtoken")
app.use(cors())
app.use(express.json())
app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body

  const admin = await Admin.findOne({ username })
  if (!admin) {
    return res.status(400).json({ error: "Invalid credentials" })
  }

  const isMatch = await bcrypt.compare(password, admin.password)
  if (!isMatch) {
    return res.status(400).json({ error: "Invalid credentials" })
  }

  const token = jwt.sign(
    { id: admin._id },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  )

  res.json({ token })
})
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    return res.status(401).json({ error: "No token" })
  }

  const token = authHeader.split(" ")[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.adminId = decoded.id
    next()
  } catch (err) {
    res.status(401).json({ error: "Invalid token" })
  }
}

// Middleware

const Order = require("./models/Order")
app.put("/api/orders/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body

    const validStatuses = ["pending", "preparing", "ready", "served", "cancelled"]

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" })
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )

    if (!updatedOrder) {
      return res.status(404).json({ error: "Order not found" })
    }

    res.json(updatedOrder)

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Server error" })
  }
})

// Health check
app.get("/", (req, res) => {
  res.json({ message: "HEISS Backend Running" })
})

app.post("/api/orders", async (req, res) => {
  try {
    const { tableNumber, cart } = req.body

    if (!tableNumber) {
      return res.status(400).json({ error: "Table number required" })
    }

    if (!cart || cart.length === 0) {
      return res.status(400).json({ error: "Cart is empty" })
    }

    const totalPrice = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )

    const newOrder = new Order({
      tableNumber,
      cart,
      totalPrice
    })

    await newOrder.save()

    res.status(201).json({
      message: "Order created successfully",
      order: newOrder
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Server error" })
  }
})

// Get All Orders (Admin)
app.get("/api/orders", async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 })
  res.json(orders)
})


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
