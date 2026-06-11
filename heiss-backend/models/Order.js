const mongoose = require("mongoose")

const OrderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  tableNumber: {
    type: Number,
    required: true
  },
  cart: [
    {
      id: Number,
      name: String,
      price: Number,
      quantity: Number,
      image: String,
      removedIngredients: {
        type: [String],
        default: []
      },
      note: {
        type: String,
        default: ""
      }
    }
  ],
  totalPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "preparing", "ready", "served", "cancelled"],
    default: "pending"
  }
}, { timestamps: true })

module.exports = mongoose.model("Order", OrderSchema)
