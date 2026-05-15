const redis = require("../config/redis")

async function cacheMiddleware(key, ttl = 30) {
  return async (req, res, next) => {
    try {
      const cached = await redis.get(key)
      if (cached) {
        console.log(`✅ Cache hit: ${key}`)
        return res.json(JSON.parse(cached))
      }
      console.log(`❌ Cache miss: ${key}`)

      // Override res.json to intercept and cache the response
      const originalJson = res.json.bind(res)
      res.json = async (data) => {
        await redis.setex(key, ttl, JSON.stringify(data))
        return originalJson(data)
      }

      next()
    } catch (err) {
      console.error("Cache middleware error:", err.message)
      next()
    }
  }
}

async function invalidateCache(...keys) {
  try {
    await Promise.all(keys.map(key => redis.del(key)))
    console.log(`🗑️ Cache invalidated: ${keys.join(", ")}`)
  } catch (err) {
    console.error("Cache invalidation error:", err.message)
  }
}

module.exports = { cacheMiddleware, invalidateCache }