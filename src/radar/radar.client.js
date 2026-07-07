const axios = require('axios');

class RadarClient {
  /**
   * Obtiene la configuración de mapas meteorológicos de RainViewer
   * @returns {Promise<object>}
   */
  async getRainViewerMaps() {
    try {
      const response = await axios.get('https://api.rainviewer.com/public/weather-maps.json');
      return response.data;
    } catch (error) {
      console.warn('⚠️ Alerta: Error al llamar a RainViewer API, usando datos simulados de respaldo. Motivo:', error.message);
      
      const now = Math.floor(Date.now() / 1000);
      const pastTimestamps = [];
      for (let i = 11; i >= 0; i--) {
        pastTimestamps.push(now - (i * 600)); // Intervalos de 10 minutos (últimas 2 horas)
      }

      return {
        version: '2.0',
        generated: now,
        host: 'https://tilecache.rainviewer.com',
        radar: {
          past: pastTimestamps.map(t => ({ time: t, path: `/v2/radar/${t}` })),
          nowcast: [
            { time: now + 600, path: `/v2/radar/${now + 600}` },
            { time: now + 1200, path: `/v2/radar/${now + 1200}` }
          ]
        }
      };
    }
  }
}

module.exports = new RadarClient();
