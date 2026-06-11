const redis = require("../config/redis")

async function cacheMiddleware(key, ttlSeconds = 60) {
  return async (req, res, next) => {
    try {
      const cached = await redis.get(key)

      if (cached) {
        return res.json(JSON.parse(cached))
      }

      const originalJson = res.json.bind(res)

      res.json = (body) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          redis
            .set(key, JSON.stringify(body), ttlSeconds)
            .catch((err) => console.warn("Cache write skipped:", err.message))
        }

        return originalJson(body)
      }
    } catch (err) {
      console.warn("Cache read skipped:", err.message)
    }

    next()
  }
}

async function invalidateCache(...keys) {
  const uniqueKeys = [...new Set(keys.filter(Boolean))]
  if (uniqueKeys.length === 0) return

  try {
    await redis.del(...uniqueKeys)
  } catch (err) {
    console.warn("Cache invalidation skipped:", err.message)
  }
}

module.exports = {
  cacheMiddleware,
  invalidateCache
}
