const express = require("express")
const cors = require("cors")

const app = express()
const PORT = 5000

// Middleware
app.use(cors())
app.use(express.json())

// Temporary in-memory storage
let orders = []

// Health check
app.get("/", (req, res) => {
  res.json({ message: "HEISS Backend Running" })
})

// Create Order
app.post("/api/orders", (req, res) => {
  const { tableNumber, cart } = req.body

  // Basic validation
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

  const newOrder = {
    id: orders.length + 1,
    tableNumber,
    cart,
    totalPrice,
    status: "pending",
    createdAt: new Date()
  }

  orders.push(newOrder)

  res.status(201).json({
    message: "Order created successfully",
    order: newOrder
  })
})

// Get All Orders (Admin)
app.get("/api/orders", (req, res) => {
  res.json(orders)
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
