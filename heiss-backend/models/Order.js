const mongoose = require("mongoose")

const orderSchema = new mongoose.Schema({
  tableNumber: {
    type: String,
    required: true
  },
  cart: [
    {
      id: Number,
      name: String,
      price: Number,
      quantity: Number
    }
  ],
  totalPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    default: "pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model("Order", orderSchema)