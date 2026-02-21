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

// Middleware
app.use(cors())
app.use(express.json())
const Order = require("./models/Order")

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
