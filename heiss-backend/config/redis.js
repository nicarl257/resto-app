const Redis = require("ioredis")

const redisUrl = process.env.REDIS_URL

let client = null

if (redisUrl) {
  client = new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false
  })

  client.on("connect", () => {
    console.log("Redis connected")
  })

  client.on("error", (err) => {
    console.warn("Redis unavailable:", err.message)
  })
} else {
  console.warn("Redis disabled: REDIS_URL is not set")
}

module.exports = {
  isEnabled() {
    return Boolean(client && client.status === "ready")
  },

  async get(key) {
    if (!client) return null
    return client.get(key)
  },

  async set(key, value, ttlSeconds) {
    if (!client) return null
    if (ttlSeconds) {
      return client.set(key, value, "EX", ttlSeconds)
    }
    return client.set(key, value)
  },

  async del(...keys) {
    if (!client || keys.length === 0) return 0
    return client.del(...keys)
  }
}
