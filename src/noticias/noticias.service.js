const noticiasClient = require('./noticias.client');
const cache = require('../utils/cache');

class NoticiasService {
  /**
   * Obtiene noticias relevantes de clima con caché de 30 minutos
   * @returns {Promise<array>}
   */
  async getNoticiasClimaticas({ query = '', categoria = '' } = {}) {
    const cacheKey = `weather_news:${query}:${categoria}`;
    const cachedNews = cache.get(cacheKey);

    if (cachedNews) {
      console.log('🎯 Retornando noticias climáticas del caché');
      return cachedNews;
    }

    const searchQuery = this._armarConsultaNoticias({ query, categoria });
    console.log(`🌐 Consultando noticias frescas del proveedor con: ${searchQuery}`);
    const news = await noticiasClient.getNoticias(searchQuery);

    // Guardar en caché por 30 minutos (1800 segundos)
    cache.set(cacheKey, news, 1800);
    return news;
  }

  _armarConsultaNoticias({ query = '', categoria = '' } = {}) {
    if (query && query.trim()) {
      return query.trim();
    }

    const mapaCategorias = {
      general: 'clima OR weather OR meteorologia',
      science: 'ciencia clima meteorologia',
      technology: 'tecnologia clima meteorologia',
      sports: 'deportes clima meteorologia',
      world: 'mundo clima meteorologia'
    };

    return mapaCategorias[categoria] || 'clima OR weather OR meteorologia';
  }
}

module.exports = new NoticiasService();
