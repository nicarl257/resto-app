const mongoose = require("mongoose")

const OrderSchema = new mongoose.Schema({
  tableNumber: Number,
  cart: Array,
  totalPrice: Number,
  status: {
    type: String,
    default: "pending"
  }
}, { timestamps: true })

module.exports = mongoose.model("Order", OrderSchema)