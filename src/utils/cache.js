const env = require('../config/env');

class MemoryCache {
  constructor() {
    this.store = new Map();
    console.log('🧠 Caché en memoria inicializado (sin Redis)');
  }

  /**
   * Obtener un valor del caché
   * @param {string} key 
   * @returns {any|null}
   */
  get(key) {
    const item = this.store.get(key);
    if (!item) return null;

    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return item.value;
  }

  /**
   * Guardar un valor en el caché con un tiempo de vida (TTL)
   * @param {string} key 
   * @param {any} value 
   * @param {number} ttlSeconds (Por defecto: 600 segundos = 10 minutos)
   * @returns {boolean}
   */
  set(key, value, ttlSeconds = 600) {
    const expiresAt = Date.now() + (ttlSeconds * 1000);
    this.store.set(key, { value, expiresAt });
    return true;
  }

  /**
   * Eliminar un elemento del caché
   * @param {string} key 
   * @returns {boolean}
   */
  del(key) {
    return this.store.delete(key);
  }

  /**
   * Limpiar todo el caché
   */
  clear() {
    this.store.clear();
  }
}

// Por ahora usaremos MemoryCache de forma predeterminada
// En el futuro, si env.REDIS_URL está configurado, podríamos retornar un cliente Redis.
const cache = new MemoryCache();

module.exports = cache;
