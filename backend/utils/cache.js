// Simple in-memory cache with TTL
class SimpleCache {
  constructor() {
    this.cache = new Map();
  }

  set(key, value, ttlMs = 30000) { // Default 30 seconds TTL
    const expiresAt = Date.now() + ttlMs;
    this.cache.set(key, { value, expiresAt });
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  clear() {
    this.cache.clear();
  }

  size() {
    return this.cache.size;
  }
}

const cache = new SimpleCache();

export const getCachedData = async (key, fetchFn, ttlMs = 30000) => {
  let data = cache.get(key);
  if (data) {
    console.log(`Cache hit for key: ${key}`);
    return data;
  }

  console.log(`Cache miss for key: ${key}, fetching...`);
  data = await fetchFn();
  cache.set(key, data, ttlMs);
  return data;
};

export default cache;
