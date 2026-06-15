const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    // Not required for guests
    required: false,
    unique: true,
    sparse: true,   // allows multiple docs with null email (guests)
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true,
    default: null
  },
  password: {
    type: String,
    required: false,  // guests have no password
    default: null
  },
  role: {
    type: String,
    enum: ["customer", "guest", "admin"],
    default: "customer"
  },
  loyaltyPoints: {
    type: Number,
    default: 0
  },
  favourites: {
    type: [Number],
    default: []
  },
  profilePicture: {
    type: String,
    default: null
  },

  // ── Guest expiry ──
  // MongoDB TTL index watches this field.
  // When expiresAt is reached, MongoDB auto-deletes the document.
  // Regular customers have this as null so they are never deleted.
  expiresAt: {
    type: Date,
    default: null
  }

}, { timestamps: true })

// ── TTL Index ──
// MongoDB checks this every ~60 seconds and deletes any document
// where expiresAt <= now. The index only fires when expiresAt is not null.
userSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

module.exports = mongoose.model("User", userSchema)