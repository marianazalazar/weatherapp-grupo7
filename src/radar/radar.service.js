const radarClient = require('./radar.client');
const cache = require('../utils/cache');

class RadarService {
  /**
   * Obtiene la configuración de radar (timestamps, host de tiles) con caché de 5 minutos
   * @returns {Promise<object>}
   */
  async getRadarConfig() {
    const cacheKey = 'radar_config';
    const cachedConfig = cache.get(cacheKey);

    if (cachedConfig) {
      console.log('🎯 Retornando configuración de radar del caché');
      return cachedConfig;
    }

    console.log('🌐 Consultando configuración fresca de radar desde RainViewer');
    const config = await radarClient.getRainViewerMaps();
    
    // Guardar en caché por 5 minutos (300 segundos)
    cache.set(cacheKey, config, 300);
    return config;
  }
}

module.exports = new RadarService();
